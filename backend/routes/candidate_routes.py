from flask import Blueprint, jsonify, request
from models.candidate_model import Candidate
from services.ranking import rank_candidates

candidate_bp = Blueprint('candidate', __name__)

@candidate_bp.route('/', methods=['GET'])
def get_all_candidates():
    job_id = request.args.get('job_id')
    batch_id = request.args.get('batch_id')
    
    query = Candidate.query
    if job_id:
        query = query.filter_by(job_id=job_id)
    if batch_id:
        query = query.filter_by(batch_id=batch_id)
        
    candidates = query.all()
        
    # Rank them
    ranked = rank_candidates(candidates)
    
    return jsonify([c.to_dict() for c in ranked]), 200

@candidate_bp.route('/<int:candidate_id>', methods=['GET'])
def get_candidate(candidate_id):
    candidate = Candidate.query.get(candidate_id)
    if not candidate:
        return jsonify({"error": "Candidate not found"}), 404
        
    return jsonify(candidate.to_dict()), 200

@candidate_bp.route('/stats', methods=['GET'])
def get_stats():
    """Returns aggregate stats for Dashboard and Analytics."""
    from models.job_model import JobDescription
    total = Candidate.query.count()
    selected = Candidate.query.filter_by(status='Selected').count()
    rejected = Candidate.query.filter_by(status='Rejected').count()
    pending = Candidate.query.filter_by(status='Pending').count()
    interviewing = Candidate.query.filter_by(status='Interviewing').count()
    total_jobs = JobDescription.query.count()

    # Average match score
    from sqlalchemy import func
    avg_score_result = Candidate.query.with_entities(func.avg(Candidate.match_score)).scalar()
    avg_score = round(avg_score_result, 1) if avg_score_result else 0

    return jsonify({
        "total_candidates": total,
        "selected": selected,
        "rejected": rejected,
        "pending": pending,
        "interviewing": interviewing,
        "total_jobs": total_jobs,
        "avg_match_score": avg_score
    }), 200

