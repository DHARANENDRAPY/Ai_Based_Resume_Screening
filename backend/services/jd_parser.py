from utils.text_cleaner import clean_text
from utils.skill_extractor import extract_skills

def parse_jd(raw_text):
    """
    Parses raw job description text.
    Returns cleaned text and extracted skills.
    """
    cleaned_text = clean_text(raw_text)
    skills = extract_skills(cleaned_text)
    
    return {
        'cleaned_text': cleaned_text,
        'skills': skills
    }
