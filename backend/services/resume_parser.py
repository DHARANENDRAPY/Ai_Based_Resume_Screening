import os

# ── Paths for OCR dependencies ────────────────────────────────────────────────
TESSERACT_PATH = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
POPPLER_PATH   = r"C:\poppler-25.12.0\Library\bin"


def extract_text_from_file(file_path):
    """
    Extracts text from PDF or DOCX using a 3-tier fallback strategy:
      Tier 1 — pdfplumber     (text-based modern PDFs)
      Tier 2 — PyPDF2         (older text-based PDFs)
      Tier 3 — OCR/Tesseract  (scanned/image PDFs)
    """
    _, ext = os.path.splitext(file_path)
    ext = ext.lower()

    if ext == '.pdf':
        return extract_text_from_pdf(file_path)
    elif ext == '.docx':
        return extract_text_from_docx(file_path)
    else:
        raise ValueError(f"Unsupported file format: {ext}")


def extract_text_from_pdf(file_path):
    fname = os.path.basename(file_path)

    # ── Tier 1: pdfplumber ────────────────────────────────────────────────────
    try:
        import pdfplumber
        text = ""
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                pt = page.extract_text()
                if pt:
                    text += pt + " "
        if len(text.strip()) > 50:
            print(f"[pdfplumber] {fname}: {len(text)} chars")
            return text.strip()
    except Exception as e:
        print(f"[pdfplumber] {fname} failed: {e}")

    # ── Tier 2: PyPDF2 ────────────────────────────────────────────────────────
    try:
        from PyPDF2 import PdfReader
        text = ""
        with open(file_path, 'rb') as f:
            reader = PdfReader(f)
            for page in reader.pages:
                pt = page.extract_text()
                if pt:
                    text += pt + " "
        if len(text.strip()) > 50:
            print(f"[PyPDF2] {fname}: {len(text)} chars")
            return text.strip()
    except Exception as e:
        print(f"[PyPDF2] {fname} failed: {e}")

    # ── Tier 3: OCR via Tesseract + Poppler ──────────────────────────────────
    print(f"[OCR] {fname}: falling back to OCR...")
    return extract_text_via_ocr(file_path)


def extract_text_via_ocr(file_path):
    """Convert each PDF page to an image then run Tesseract OCR on it."""
    fname = os.path.basename(file_path)
    text = ""

    try:
        import pytesseract
        from pdf2image import convert_from_path
        from PIL import Image

        # Point pytesseract to the Tesseract binary
        pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH

        # Convert PDF pages → PIL Images (requires Poppler)
        images = convert_from_path(
            file_path,
            dpi=200,                   # 200 DPI — good quality vs speed balance
            poppler_path=POPPLER_PATH
        )

        for i, img in enumerate(images):
            page_text = pytesseract.image_to_string(img, lang='eng')
            text += page_text + " "

        char_count = len(text.strip())
        if char_count > 50:
            print(f"[OCR] {fname}: {char_count} chars from {len(images)} page(s)")
            return text.strip()
        else:
            print(f"[OCR] {fname}: WARNING - only {char_count} chars. May be a corrupt or blank PDF.")
            return text.strip()

    except Exception as e:
        print(f"[OCR] {fname} FAILED: {e}")
        return ""


def extract_text_from_docx(file_path):
    """Extract text from DOCX including tables."""
    fname = os.path.basename(file_path)
    text = ""
    try:
        import docx
        doc = docx.Document(file_path)
        # Extract paragraphs
        for para in doc.paragraphs:
            text += para.text + " "
        # Extract tables
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    text += cell.text + " "
        print(f"[DOCX] {fname}: {len(text)} chars")
    except Exception as e:
        print(f"[DOCX] {fname} failed: {e}")
    return text.strip()
