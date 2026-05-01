"""
HireAI Scorer
=============
Blended scoring strategy:
  - If trained model.pkl exists → use ML classifier probability (primary)
  - Always + TF-IDF cosine similarity (secondary)
  - Always + skill keyword overlap (tertiary)

Final score = weighted blend of all available signals.
"""

import os
import joblib

# Path to the trained model
_MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'training', 'model.pkl')
_model_data = None
_model_loaded = False


def _load_model():
    """Lazily load model.pkl once on first use."""
    global _model_data, _model_loaded
    if _model_loaded:
        return _model_data
    _model_loaded = True
    if os.path.exists(_MODEL_PATH):
        try:
            _model_data = joblib.load(_MODEL_PATH)
            cats = len(_model_data.get('categories', []))
            acc  = _model_data.get('accuracy', 'N/A')
            print(f"[Scorer] Loaded ML model: {cats} categories, accuracy={acc}%")
        except Exception as e:
            print(f"[Scorer] Could not load model.pkl: {e}")
            _model_data = None
    else:
        print("[Scorer] No model.pkl found — using TF-IDF + skill overlap only.")
        _model_data = None
    return _model_data


def _ml_score(jd_title, resume_text):
    """
    Use the trained classifier to get probability that resume matches
    the job title category. Returns 0-100.
    """
    model_data = _load_model()
    if not model_data:
        return None

    pipeline   = model_data.get('pipeline')
    categories = model_data.get('categories', [])

    if not pipeline or not categories:
        return None

    # Normalize the JD title to match how we trained labels
    import re
    label = jd_title.strip()
    label = re.sub(r'\s+resumes?\s*$', '', label, flags=re.IGNORECASE).strip()
    label = re.sub(r'(?<=[a-z])(?=[A-Z])', ' ', label)
    label = label.replace('_', ' ').replace('-', ' ')
    label = re.sub(r'\s+', ' ', label).strip().title()

    # Find the best matching category
    matched_cat = None
    label_lower = label.lower()
    for cat in categories:
        if cat.lower() == label_lower:
            matched_cat = cat
            break
    # Fuzzy: partial word match
    if not matched_cat:
        for cat in categories:
            cat_words = set(cat.lower().split())
            label_words = set(label_lower.split())
            if cat_words & label_words:  # any word overlap
                matched_cat = cat
                break

    if not matched_cat:
        print(f"[Scorer] Job '{label}' not in model categories. Skipping ML score.")
        return None

    try:
        proba = pipeline.predict_proba([resume_text])[0]
        cat_idx = pipeline.classes_.tolist().index(matched_cat)
        ml_prob = proba[cat_idx]
        # Scale: raw probability is often low in multi-class. Boost it meaningfully.
        # Use rank-based scaling: top probability → higher score
        sorted_proba = sorted(proba, reverse=True)
        rank = sorted_proba.index(ml_prob) + 1  # rank 1 = best
        # Score: 100 if rank 1, scaled down by rank
        rank_score = max(0, 100 - (rank - 1) * (80 / len(categories)))
        # Combine with raw probability scaled 0-100
        raw_score = ml_prob * 100 * len(categories)  # normalize to reasonable range
        raw_score = min(raw_score, 100)
        ml_score = 0.5 * rank_score + 0.5 * raw_score
        print(f"[Scorer] ML: cat='{matched_cat}' rank={rank}/{len(categories)} prob={ml_prob:.3f} -> {ml_score:.1f}%")
        return ml_score
    except Exception as e:
        print(f"[Scorer] ML predict error: {e}")
        return None


def _tfidf_score(jd_text, resume_text):
    """TF-IDF cosine similarity. Returns 0-100."""
    if not jd_text or not resume_text:
        return 0.0
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    try:
        vectorizer = TfidfVectorizer(
            stop_words='english',
            ngram_range=(1, 2),
            max_features=10000,
            sublinear_tf=True
        )
        tfidf_matrix = vectorizer.fit_transform([jd_text, resume_text])
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])
        return float(similarity[0][0]) * 100
    except Exception:
        return 0.0


def _skill_overlap_score(jd_text, resume_text):
    """Skill keyword overlap ratio. Returns 0-100."""
    try:
        from utils.skill_extractor import extract_skills
        jd_skills = set(s.strip().lower() for s in extract_skills(jd_text).split(',') if s.strip())
        res_skills = set(s.strip().lower() for s in extract_skills(resume_text).split(',') if s.strip())
        if not jd_skills:
            return 0.0
        overlap = jd_skills & res_skills
        return (len(overlap) / len(jd_skills)) * 100
    except Exception:
        return 0.0


def calculate_match_score(jd_text, resume_text, jd_title=''):
    """
    Main scoring function. Returns blended score 0-100.

    Weights:
      - ML classifier probability: 50% (if model available)
      - TF-IDF cosine similarity:  30% (always)
      - Skill keyword overlap:     20% (always)

    Without ML model:
      - TF-IDF: 70%
      - Skill overlap: 30%
    """
    if not jd_text or not resume_text:
        return 0.0

    tfidf  = _tfidf_score(jd_text, resume_text)
    skills = _skill_overlap_score(jd_text, resume_text)
    ml     = _ml_score(jd_title, resume_text) if jd_title else None

    if ml is not None:
        blended = (0.50 * ml) + (0.30 * tfidf) + (0.20 * skills)
        print(f"[Scorer] ML={ml:.1f}% TF-IDF={tfidf:.1f}% Skills={skills:.1f}% -> Blended={blended:.1f}%")
    else:
        blended = (0.70 * tfidf) + (0.30 * skills)
        print(f"[Scorer] TF-IDF={tfidf:.1f}% Skills={skills:.1f}% -> Blended={blended:.1f}%")

    return round(min(blended, 100), 2)
