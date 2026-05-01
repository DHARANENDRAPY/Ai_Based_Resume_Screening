r"""
HireAI - Fast Resume Classifier Training Pipeline
===================================================
Fast mode: max 20 PDFs per category, first page only, DPI=100.
Full training completes in ~5-10 minutes instead of hours.

Run from backend/:
    venv/Scripts/python.exe training/train_model.py
    venv/Scripts/python.exe training/train_model.py --no-cache   (re-extract)
    venv/Scripts/python.exe training/train_model.py --max 30     (more samples)
"""

import os, sys, re, time, joblib, warnings
warnings.filterwarnings('ignore')

# ── Paths ─────────────────────────────────────────────────────────────────────
THIS_DIR     = os.path.dirname(os.path.abspath(__file__))  # backend/training/
BACKEND_DIR  = os.path.dirname(THIS_DIR)                   # backend/
PROJECT_ROOT = os.path.dirname(BACKEND_DIR)                # project root
sys.path.insert(0, BACKEND_DIR)

TESSERACT_PATH   = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
POPPLER_PATH     = r"C:\poppler-25.12.0\Library\bin"
TEST_RESUMES_DIR = os.path.join(PROJECT_ROOT, 'test_resumes')
MODEL_PATH       = os.path.join(THIS_DIR, 'model.pkl')
CACHE_PATH       = os.path.join(THIS_DIR, 'text_cache.pkl')

# ── Label Normalizer ──────────────────────────────────────────────────────────
def normalize_label(folder_name):
    label = folder_name.strip()
    label = re.sub(r'\s+resumes?\s*$', '', label, flags=re.IGNORECASE).strip()
    label = re.sub(r'(?<=[a-z])(?=[A-Z])', ' ', label)
    label = label.replace('_', ' ').replace('-', ' ')
    label = re.sub(r'\s+', ' ', label).strip().title()
    return label


# ── Fast single-page extractor ────────────────────────────────────────────────
def extract_text_fast(pdf_path, max_pages=2):
    """
    3-tier extraction. For OCR, only process first max_pages pages at DPI=100.
    This is ~3x faster than full-document OCR at DPI=150.
    """
    # Tier 1: pdfplumber (instant for text PDFs)
    try:
        import pdfplumber
        text = ""
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages[:max_pages]:
                pt = page.extract_text()
                if pt:
                    text += pt + " "
        if len(text.strip()) > 50:
            return text.strip()
    except Exception:
        pass

    # Tier 2: PyPDF2
    try:
        from PyPDF2 import PdfReader
        text = ""
        with open(pdf_path, 'rb') as f:
            reader = PdfReader(f)
            for page in reader.pages[:max_pages]:
                pt = page.extract_text()
                if pt:
                    text += pt + " "
        if len(text.strip()) > 50:
            return text.strip()
    except Exception:
        pass

    # Tier 3: OCR — first page only, low DPI for speed
    try:
        import pytesseract
        from pdf2image import convert_from_path
        pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH
        images = convert_from_path(
            pdf_path,
            dpi=100,                    # 100 DPI — much faster, still readable
            first_page=1,
            last_page=max_pages,        # only first N pages
            poppler_path=POPPLER_PATH
        )
        text = " ".join(pytesseract.image_to_string(img, lang='eng') for img in images)
        return text.strip()
    except Exception:
        pass

    return ""


# ── Dataset Builder ───────────────────────────────────────────────────────────
def build_dataset(use_cache=True, max_per_category=20):
    if use_cache and os.path.exists(CACHE_PATH):
        print("[Cache] Loading cached extractions...")
        data = joblib.load(CACHE_PATH)
        print(f"[Cache] {len(data['texts'])} samples loaded.")
        return data['texts'], data['labels']

    texts, labels, skipped = [], [], 0
    label_counts = {}

    # Use scandir for robust Unicode path handling on Windows
    try:
        all_folders = sorted(
            [e.name for e in os.scandir(TEST_RESUMES_DIR) if e.is_dir()],
            key=str.lower
        )
    except Exception as e:
        print(f"ERROR scanning {TEST_RESUMES_DIR}: {e}")
        sys.exit(1)

    print(f"\nFound {len(all_folders)} folders | max {max_per_category} samples per category")
    print("=" * 65)

    for i, folder in enumerate(all_folders):
        try:
            folder_path = os.path.join(TEST_RESUMES_DIR, folder)
            label = normalize_label(folder)

            # List PDFs using scandir to handle unicode filenames
            pdfs = sorted([
                e.name for e in os.scandir(folder_path)
                if e.is_file() and e.name.lower().endswith('.pdf')
            ])

            if not pdfs:
                continue

            # Skip if we already have enough samples for this label
            already = label_counts.get(label, 0)
            if already >= max_per_category:
                print(f"[{i+1}/{len(all_folders)}] SKIP '{label}' (already {already} samples)")
                continue

            need = max_per_category - already
            sample = pdfs[:need]

            print(f"[{i+1}/{len(all_folders)}] '{label}' — {len(sample)}/{len(pdfs)} pdfs ...", end=' ', flush=True)
            t0 = time.time()
            folder_ok = 0

            for pdf_name in sample:
                try:
                    pdf_path = os.path.join(folder_path, pdf_name)
                    text = extract_text_fast(pdf_path, max_pages=2)
                    if len(text) > 80:
                        texts.append(text)
                        labels.append(label)
                        label_counts[label] = label_counts.get(label, 0) + 1
                        folder_ok += 1
                    else:
                        skipped += 1
                except Exception:
                    skipped += 1

            print(f"{folder_ok} ok | {time.time()-t0:.0f}s")

        except Exception as e:
            print(f"[{i+1}] ERROR on folder '{folder}': {e}")
            continue

    print(f"\n{'='*65}")
    print(f"Dataset: {len(texts)} samples | {len(label_counts)} categories | {skipped} skipped")
    for lbl, cnt in sorted(label_counts.items()):
        print(f"  {lbl}: {cnt}")
    print(f"{'='*65}")

    joblib.dump({'texts': texts, 'labels': labels}, CACHE_PATH)
    print(f"[Cache] Saved -> {CACHE_PATH}")
    return texts, labels


# ── Trainer ───────────────────────────────────────────────────────────────────
def train(texts, labels):
    from sklearn.pipeline import Pipeline
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.model_selection import cross_val_score, train_test_split
    from sklearn.metrics import accuracy_score, classification_report

    # Filter out categories with < 3 samples (can't stratify-split)
    from collections import Counter
    counts = Counter(labels)
    valid = {l for l, c in counts.items() if c >= 3}
    filtered = [(t, l) for t, l in zip(texts, labels) if l in valid]
    if len(filtered) < len(texts):
        dropped = len(texts) - len(filtered)
        print(f"[Train] Dropped {dropped} samples from categories with <3 examples.")
    texts_f, labels_f = zip(*filtered) if filtered else ([], [])

    print(f"\n[Training] {len(texts_f)} samples, {len(valid)} categories")
    X_train, X_test, y_train, y_test = train_test_split(
        texts_f, labels_f, test_size=0.2, random_state=42, stratify=labels_f
    )

    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(
            stop_words='english',
            ngram_range=(1, 2),
            max_features=20000,
            sublinear_tf=True,
            min_df=1,
        )),
        ('clf', LogisticRegression(
            max_iter=1000, C=5.0, solver='lbfgs',
            n_jobs=-1,
        ))
    ])

    print("[Training] Fitting... ", end='', flush=True)
    t0 = time.time()
    pipeline.fit(X_train, y_train)
    print(f"done in {time.time()-t0:.1f}s")

    y_pred = pipeline.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"\n[Accuracy] Test set: {acc*100:.1f}%")

    print("[CV] 5-fold cross-validation... ", end='', flush=True)
    cv = cross_val_score(pipeline, texts_f, labels_f, cv=5, scoring='accuracy', n_jobs=-1)
    print(f"done")
    print(f"[CV] {cv.mean()*100:.1f}% +/- {cv.std()*100:.1f}%")

    print("\n[Report]")
    print(classification_report(y_test, y_pred, zero_division=0))

    model_data = {
        'pipeline':   pipeline,
        'categories': sorted(valid),
        'accuracy':   round(acc * 100, 1),
        'cv_mean':    round(cv.mean() * 100, 1),
        'cv_std':     round(cv.std() * 100, 1),
        'n_samples':  len(texts_f),
    }
    joblib.dump(model_data, MODEL_PATH)
    print(f"\n[Saved] {MODEL_PATH}")
    print(f"        {len(valid)} categories | Accuracy {model_data['accuracy']}% | CV {model_data['cv_mean']}%")
    return model_data


# ── Main ──────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('--no-cache', action='store_true', help='Re-extract all PDFs')
    parser.add_argument('--max', type=int, default=20, help='Max samples per category (default 20)')
    args = parser.parse_args()

    print("=" * 65)
    print(" HireAI — Fast Resume Classifier Training")
    print(f" Max samples/category: {args.max} | Cache: {'OFF' if args.no_cache else 'ON'}")
    print("=" * 65)

    texts, labels = build_dataset(use_cache=not args.no_cache, max_per_category=args.max)
    if len(texts) < 10:
        print("ERROR: Not enough samples. Check test_resumes/ directory.")
        sys.exit(1)

    result = train(texts, labels)

    print("\n" + "=" * 65)
    print(" DONE! Restart the Flask backend to use the new model.")
    print("=" * 65)
