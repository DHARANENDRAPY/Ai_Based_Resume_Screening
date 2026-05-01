import requests
import os

BASE_URL = "http://localhost:5000/api"

def test_jd():
    print("Testing JD Analyze...")
    data = {
        "title": "Senior Frontend Engineer",
        "text": "We are looking for a Senior Frontend Engineer with 5+ years of experience in React, JavaScript, and CSS. Knowledge of Node.js is a plus."
    }
    response = requests.post(f"{BASE_URL}/jd/analyze", json=data)
    print(response.status_code)
    print(response.json())
    return response.json().get('job', {}).get('id')

def test_resume_upload(job_id):
    print("\nTesting Resume Upload...")
    
    # Create a dummy txt file to simulate resume for now (our backend accepts pdf/docx but we didn't enforce magic bytes yet, just extension)
    # Actually wait, our file_handler allows ONLY pdf and docx. So we need a dummy docx or pdf. 
    # To keep this test simple, let's just make a file that ends in .docx 
    with open("dummy_resume.docx", "w") as f:
        f.write("I am a software engineer with experience in React and JavaScript.")
        
    with open("dummy_resume.docx", "rb") as f:
        files = {'file': ('dummy_resume.docx', f)}
        data = {
            'job_id': job_id,
            'name': 'Test Candidate',
            'email': 'test@example.com'
        }
        response = requests.post(f"{BASE_URL}/resume/upload", files=files, data=data)
        print(response.status_code)
        print(response.json())

if __name__ == "__main__":
    job_id = test_jd()
    if job_id:
        test_resume_upload(job_id)
