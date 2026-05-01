from flask import Blueprint, request, jsonify
from models.database import db
from models.candidate_model import Candidate
from models.job_model import JobDescription
from utils.file_handler import save_uploaded_file
from utils.text_cleaner import clean_text
from utils.skill_extractor import extract_skills
from services.resume_parser import extract_text_from_file
from services.scorer import calculate_match_score
from utils.metadata_extractor import extract_metadata

resume_bp = Blueprint('resume', __name__)

@resume_bp.route('/upload', methods=['POST'])
def upload_resume():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
        
    file = request.files['file']
    job_id = request.form.get('job_id')
    batch_id = request.form.get('batch_id')
    form_name = request.form.get('name')
    form_email = request.form.get('email')
    
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if not job_id:
        return jsonify({"error": "Missing job_id"}), 400
        
    # Get associated JD to score against
    job = JobDescription.query.get(job_id)
    if not job:
        return jsonify({"error": "Job not found"}), 404
        
    # 1. Save file
    file_path = save_uploaded_file(file)
    if not file_path:
        return jsonify({"error": "Invalid file type. Only PDF/DOCX allowed."}), 400
        
    # 2. Extract Text
    raw_text = extract_text_from_file(file_path)
    cleaned_text = clean_text(raw_text)
    
    # 3. Extract Skills & Metadata
    skills = extract_skills(cleaned_text)
    metadata = extract_metadata(raw_text)
    
    # Use form data ONLY if it's a real non-empty value, else extract from resume
    final_name  = (form_name.strip()  if form_name  else '') or metadata['name']  or 'Unknown Candidate'
    final_email = (form_email.strip() if form_email else '') or metadata['email'] or ''
    
    # 4. Score Candidate (pass job title so ML model can find the right category)
    score = calculate_match_score(job.raw_text, raw_text, jd_title=job.title)
    
    # 5. Save to DB
    candidate = Candidate(
        job_id=job.id,
        name=final_name,
        email=final_email,
        file_path=file_path,
        raw_text=raw_text,
        extracted_skills=skills,
        match_score=score,
        status='Pending',
        batch_id=batch_id
    )
    db.session.add(candidate)
    db.session.commit()
    
    return jsonify({
        "message": "Resume uploaded and scored successfully",
        "candidate": candidate.to_dict()
    }), 201
