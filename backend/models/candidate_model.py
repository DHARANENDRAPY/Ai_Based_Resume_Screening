from .database import db
from datetime import datetime

class Candidate(db.Model):
    __tablename__ = 'candidates'
    
    id = db.Column(db.Integer, primary_key=True)
    job_id = db.Column(db.Integer, db.ForeignKey('job_descriptions.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), nullable=True)
    
    # Storage details
    file_path = db.Column(db.String(255), nullable=False)
    raw_text = db.Column(db.Text, nullable=True)
    extracted_skills = db.Column(db.Text, nullable=True)
    
    # Analysis results
    match_score = db.Column(db.Float, nullable=True)
    status = db.Column(db.String(50), default='Pending') # Pending, Interviewing, Offered, Rejected
    
    # AI Feedback
    feedback_text = db.Column(db.Text, nullable=True)
    
    # Batch tracking
    batch_id = db.Column(db.String(100), nullable=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'job_id': self.job_id,
            'name': self.name,
            'email': self.email,
            'file_path': self.file_path,
            'extracted_skills': self.extracted_skills,
            'match_score': self.match_score,
            'status': self.status,
            'feedback_text': self.feedback_text,
            'batch_id': self.batch_id,
            'created_at': self.created_at.isoformat()
        }
