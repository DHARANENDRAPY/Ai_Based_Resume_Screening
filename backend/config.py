import os
from dotenv import load_dotenv

# Load .env file from same directory as config.py
load_dotenv(os.path.join(os.path.abspath(os.path.dirname(__file__)), '.env'), override=True)

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'super-secret-key-hireai'
    
    # Database
    BASE_DIR = os.path.abspath(os.path.dirname(__file__))
    SQLALCHEMY_DATABASE_URI = f"sqlite:///{os.path.join(BASE_DIR, 'hireai.db')}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Uploads
    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max upload
    ALLOWED_EXTENSIONS = {'pdf', 'docx'}
    
    # Ollama Local LLM
    OLLAMA_API_URL = 'http://localhost:11434/api/generate'
    OLLAMA_MODEL = 'mistral'
    
    # Email SMTP (Fallback defaults for test)
    SMTP_SERVER = os.environ.get('SMTP_SERVER') or 'smtp.gmail.com'
    SMTP_PORT = int(os.environ.get('SMTP_PORT') or 587)
    SMTP_USERNAME = os.environ.get('SMTP_USERNAME') or 'your-email@gmail.com'
    SMTP_PASSWORD = os.environ.get('SMTP_PASSWORD') or 'your-app-password'
