import re

def clean_text(text):
    """
    Basic text cleaner:
    - Lowercase
    - Remove extra whitespace
    - Remove special characters that aren't useful
    """
    if not text:
        return ""
    
    # Lowercase
    text = text.lower()
    
    # Replace newlines with spaces
    text = re.sub(r'[\r\n]+', ' ', text)
    
    # Remove special characters but keep alphanumeric, basic punctuation
    text = re.sub(r'[^a-z0-9\s.,;:\-]', '', text)
    
    # Collapse multiple spaces
    text = re.sub(r'\s+', ' ', text).strip()
    
    return text
