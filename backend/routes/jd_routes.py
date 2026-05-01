from flask import Blueprint, request, jsonify
from models.database import db
from models.job_model import JobDescription
from services.jd_parser import parse_jd

jd_bp = Blueprint('jd', __name__)

@jd_bp.route('/analyze', methods=['POST'])
def analyze_jd():
    data = request.json
    if not data or 'text' not in data or 'title' not in data:
        return jsonify({"error": "Missing 'title' or 'text' in request"}), 400
        
    title = data['title']
    raw_text = data['text']
    
    # Parse
    result = parse_jd(raw_text)
    
    # Store
    job = JobDescription(
        title=title,
        raw_text=raw_text,
        extracted_skills=result['skills']
    )
    db.session.add(job)
    db.session.commit()
    
    return jsonify({
        "message": "Job Description parsed and saved successfully.",
        "job": job.to_dict()
    }), 201

@jd_bp.route('/', methods=['GET'])
def get_jds():
    jobs = JobDescription.query.order_by(JobDescription.created_at.desc()).all()
    return jsonify([job.to_dict() for job in jobs]), 200

