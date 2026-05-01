import requests
import json
from flask import current_app

def generate_feedback(candidate_name, job_title, status):
    """
    Attempts to use local Ollama instance to generate an email.
    Falls back to a template if Ollama is unreachable.
    """
    if status.lower() in ('selected', 'offered', 'selection'):
        prompt = f"Write a professional and welcoming job offer or next-steps email for {candidate_name} who applied for the {job_title} role. Keep it concise, positive, and less than 150 words."
    else:
        prompt = f"Write a polite, professional, and encouraging rejection email for {candidate_name} who applied for the {job_title} role. Keep it concise, constructive, and less than 150 words."
        
    try:
        response = requests.post(
            current_app.config['OLLAMA_API_URL'],
            json={
                "model": current_app.config['OLLAMA_MODEL'],
                "prompt": prompt,
                "stream": False
            },
            timeout=15 # Don't hang forever
        )
        
        if response.status_code == 200:
            data = response.json()
            return data.get('response', _fallback_template(candidate_name, job_title, status))
        else:
            print(f"Ollama returned {response.status_code}: {response.text}")
            return _fallback_template(candidate_name, job_title, status)
            
    except requests.exceptions.RequestException as e:
        print(f"Ollama connection error: {e}")
        return _fallback_template(candidate_name, job_title, status)

def _fallback_template(candidate_name, job_title, status):
    if status.lower() in ('selected', 'offered', 'selection'):
        return f"Dear {candidate_name},\n\nWe are thrilled to let you know that we would like to move forward with your application for the {job_title} position. Our team was very impressed with your skills.\n\nWe will be in touch shortly with the next steps.\n\nBest,\nThe HireAI Team"
    else:
        return f"Dear {candidate_name},\n\nThank you for applying for the {job_title} role. While your background is impressive, we have decided to move forward with other candidates who more closely fit our current needs.\n\nWe wish you the best in your job search.\n\nBest,\nThe HireAI Team"
