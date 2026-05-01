from flask import Blueprint, request, jsonify
from models.database import db
from models.candidate_model import Candidate
from services.feedback_generator import generate_feedback

feedback_bp = Blueprint('feedback', __name__)

@feedback_bp.route('/generate', methods=['POST'])
def handle_generate_feedback():
    data = request.json
    candidate_id = data.get('candidate_id')
    status = data.get('status') # 'Selected' or 'Rejected'
    
    if not candidate_id or not status:
        return jsonify({"error": "Missing candidate_id or status"}), 400
        
    candidate = Candidate.query.get(candidate_id)
    if not candidate:
        return jsonify({"error": "Candidate not found"}), 404
        
    # Generate Feedback
    job_title = candidate.job.title if candidate.job else "the position"
    feedback_text = generate_feedback(candidate.name, job_title, status)
    
    # Update candidate status and feedback
    candidate.status = status
    candidate.feedback_text = feedback_text
    db.session.commit()
    
    return jsonify({
        "message": "Feedback generated successfully",
        "feedback_text": feedback_text,
        "email_body": feedback_text,   # alias expected by frontend
        "status": status
    }), 200
