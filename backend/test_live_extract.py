"""
Live diagnostic - shows EXACTLY what pdfplumber extracts from a real PDF
and what the current extractors return.
Run: venv\Scripts\python.exe test_live_extract.py <path_to_pdf>
"""
import sys, os
sys.path.insert(0, os.getcwd())

pdf_path = sys.argv[1] if len(sys.argv) > 1 else None

if not pdf_path:
    # Auto-find first PDF in uploads/ if no arg given
    upload_dir = os.path.join(os.getcwd(), 'uploads')
    if os.path.exists(upload_dir):
        pdfs = [f for f in os.listdir(upload_dir) if f.endswith('.pdf')]
        if pdfs:
            pdf_path = os.path.join(upload_dir, pdfs[0])
            print(f"[Auto] Using: {pdf_path}\n")

if not pdf_path or not os.path.exists(pdf_path):
    print("Usage: venv\\Scripts\\python.exe test_live_extract.py <path_to_pdf>")
    sys.exit(1)

# --- Extract text ---
text = ""
method = "none"

try:
    import pdfplumber
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            t = page.extract_text()
            if t: text += t + "\n"
    if len(text.strip()) > 50:
        method = "pdfplumber"
except Exception as e:
    print(f"pdfplumber failed: {e}")

if not text.strip():
    try:
        from PyPDF2 import PdfReader
        with open(pdf_path, 'rb') as f:
            r = PdfReader(f)
            for page in r.pages:
                t = page.extract_text()
                if t: text += t + "\n"
        method = "PyPDF2"
    except Exception as e:
        print(f"PyPDF2 failed: {e}")

print("=" * 65)
print(f"FILE: {os.path.basename(pdf_path)}")
print(f"METHOD: {method}  |  CHARS: {len(text)}")
print("=" * 65)
print("\n--- RAW TEXT (first 50 lines) ---")
for i, line in enumerate(text.split('\n')[:50]):
    print(f"  {i:3d}: {repr(line)}")

print("\n--- EXTRACTION RESULTS ---")
from utils.metadata_extractor import extract_metadata
from utils.skill_extractor import extract_skills
from utils.text_cleaner import clean_text

meta = extract_metadata(text)
cleaned = clean_text(text)
skills = extract_skills(cleaned)

print(f"  Name  : {repr(meta['name'])}")
print(f"  Email : {repr(meta['email'])}")
print(f"  Phone : {repr(meta['phone'])}")
print(f"  Skills: {skills[:200] if skills else '(none)'}")
