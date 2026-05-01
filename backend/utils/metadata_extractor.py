import re

# ── Section Headers Blocklist ─────────────────────────────────────────────────
SECTION_HEADERS = {
    'objective', 'executive summary', 'summary', 'profile', 'about me',
    'areas of expertise', 'expertise', 'experience', 'education', 'training',
    'skills', 'skill', 'certifications', 'projects', 'achievements',
    'hobbies', 'interests', 'references', 'awards', 'languages',
    'work experience', 'professional experience', 'employment',
    'academic', 'qualification', 'declaration', 'contact', 'personal',
    'resume objective', 'career objective', 'product portfolio',
    'technical skills', 'soft skills', 'core competencies', 'competencies',
    'internship', 'internships', 'volunteer', 'extracurricular',
    'activities', 'publications', 'research', 'patents',
    'result sheet', 'result summary', 'passing criteria',
}

# ── Job/Title Words to Reject ─────────────────────────────────────────────────
JOB_WORDS = {
    'engineer', 'developer', 'manager', 'analyst', 'consultant', 'architect',
    'designer', 'director', 'officer', 'specialist', 'executive', 'coordinator',
    'administrator', 'technician', 'intern', 'associate', 'senior', 'junior',
    'lead', 'head', 'software', 'hardware', 'network', 'data', 'web', 'mobile',
    'cloud', 'security', 'system', 'information', 'technology', 'science',
    'scientist', 'researcher', 'professor', 'lecturer', 'teacher', 'student',
    'university', 'college', 'institute', 'school', 'mahavidyapeetha',
}

# ── Connector / Filler Words ─────────────────────────────────────────────────
FILLERS = {'and', 'of', 'in', 'the', 'for', 'to', 'at', 'by', 'or', 'with'}

# ── Non-name Substring Signals ────────────────────────────────────────────────
NON_NAME_SUBSTR = [
    '@', 'http', 'www.', '.com', '.org', '.net', '.in', '.io',
    'street', 'avenue', 'road', 'floor', 'suite',
    'mobile', 'phone', 'tel:', 'email:', 'fax',
    'linkedin', 'github', 'bitbucket', 'skype',
    '+91', '+1', 'usn', 'roll', 'reg.',
    'father', 'mother', 'dob', 'date of birth',
]

EMAIL_RE  = re.compile(r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+')
PHONE_RE  = re.compile(r'(\+?\d{1,3}[\s.\-]?)?\(?\d{3,5}\)?[\s.\-]?\d{3,5}[\s.\-]?\d{4,6}')

# ── Name patterns embedded in sentences ──────────────────────────────────────
# Only match "Student Name :" or "Candidate Name :" or standalone "Name :"
# Explicitly exclude "Father Name" and "Mother Name"
INLINE_NAME_RE = re.compile(
    r'(?:student\s+name|candidate\s+name|applicant\s+name|full\s+name)\s*[:\-]\s*'
    r'([A-Z][A-Za-z]*(?:\s+[A-Z]\.?(?:\s+[A-Z][A-Za-z]+)*|\s+[A-Z][A-Za-z]+){1,3})',
    re.IGNORECASE
)


def is_likely_name(line: str) -> bool:
    """Returns True if a line looks like a human name."""
    line = line.strip()
    if not line or len(line) < 4 or len(line) > 55:
        return False

    line_lower = line.lower()

    # Reject lines with non-name substrings
    for s in NON_NAME_SUBSTR:
        if s in line_lower:
            return False

    # Reject known section headers
    if line_lower in SECTION_HEADERS:
        return False

    # Must not have digits or most punctuation
    if re.search(r'[\d,;:!?/\\&*#@%^(){}\[\]<>+_=|~`]', line):
        return False

    words = line.split()

    # Reject if every word is a section header or filler
    if all(w.lower() in (SECTION_HEADERS | FILLERS) for w in words):
        return False

    # Reject if any word is a job/institution keyword
    lower_words = {w.lower() for w in words}
    if lower_words & JOB_WORDS:
        return False

    # Name must have 2-4 words
    if not (2 <= len(words) <= 4):
        return False

    # At least half the words must start with a capital letter
    cap = [w for w in words if w and w[0].isupper()]
    if len(cap) < max(1, len(words) // 2):
        return False

    return True


def extract_name(text: str) -> str:
    """
    Multi-strategy name extractor:
      S0 - Explicit 'Name: ...' patterns in the text
      S1 - Line just before the email line
      S2 - Two consecutive ALL-CAPS single words (e.g. JESSICA / CLAIRE)
      S3 - First line in top-30 that passes is_likely_name()
    """
    if not text:
        return ""

    # ── S0: Explicit name label pattern ──────────────────────────────────────
    m = INLINE_NAME_RE.search(text[:1000])
    if m:
        raw = m.group(1).strip()
        # Strip anything after a newline or non-name characters
        raw = raw.split('\n')[0].strip()
        # Remove trailing words that look like labels (e.g. "Father Name" bled in)
        raw = re.split(r'\s+(?:father|mother|dob|date|address)', raw, flags=re.IGNORECASE)[0].strip()
        if raw:
            return raw.title() if raw.upper() == raw else raw

    lines     = [l.strip() for l in text.split('\n')]
    non_empty = [(i, l) for i, l in enumerate(lines) if l.strip()]

    # ── S1: Line immediately before the email line ───────────────────────────
    for j, (_, line) in enumerate(non_empty):
        if EMAIL_RE.search(line):
            if j > 0:
                prev = non_empty[j - 1][1]
                cand = prev.title() if prev.upper() == prev else prev
                if is_likely_name(cand):
                    return cand
            break

    # ── S2: Two consecutive ALL-CAPS single alpha words = split name ─────────
    for j in range(min(10, len(non_empty) - 1)):
        _, l1 = non_empty[j]
        _, l2 = non_empty[j + 1]
        if (l1.isupper() and l2.isupper()
                and l1.isalpha() and l2.isalpha()
                and 2 <= len(l1) <= 20 and 2 <= len(l2) <= 20):
            return l1.title() + ' ' + l2.title()

    # ── S3: Scan first 30 non-empty lines ────────────────────────────────────
    for _, line in non_empty[:30]:
        # Title-case all-caps line before testing
        cand = line.title() if (line.upper() == line and not line.isdigit()) else line
        if is_likely_name(cand):
            return cand

    return ""


def extract_email(text: str) -> str:
    """Extract first valid email address, handling common OCR noise."""
    if not text:
        return ""
    # Fix OCR noise: spaces around @ or dot
    # e.g. "john. doe @ gmail .com" → "john.doe@gmail.com"
    cleaned = re.sub(r'\s*\.\s*', '.', text)
    cleaned = re.sub(r'\s*@\s*', '@', cleaned)
    m = EMAIL_RE.search(cleaned)
    return m.group(0).strip() if m else ""


def extract_phone(text: str) -> str:
    """Extract first phone number."""
    if not text:
        return ""
    m = PHONE_RE.search(text)
    return m.group(0).strip() if m else ""


def extract_metadata(text: str) -> dict:
    """Return dict of name, email, phone extracted from resume text."""
    return {
        "name":  extract_name(text),
        "email": extract_email(text),
        "phone": extract_phone(text),
    }
