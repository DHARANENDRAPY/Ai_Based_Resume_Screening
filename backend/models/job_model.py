from .database import db
from datetime import datetime

class JobDescription(db.Model):
    __tablename__ = 'job_descriptions'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    raw_text = db.Column(db.Text, nullable=False)
    extracted_skills = db.Column(db.Text, nullable=True) # Stored as JSON string or comma-separated
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    candidates = db.relationship('Candidate', backref='job', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'extracted_skills': self.extracted_skills,
            'created_at': self.created_at.isoformat()
        }
