from flask import Flask
from flask_cors import CORS
import os
from config import Config
from models.database import db

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Ensure upload folder exists
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    
    # Initialize Extensions
    CORS(app)
    db.init_app(app)
    
    # Register Blueprints
    from routes.jd_routes import jd_bp
    from routes.resume_routes import resume_bp
    from routes.candidate_routes import candidate_bp
    from routes.feedback_routes import feedback_bp
    from routes.email_routes import email_bp
    
    app.register_blueprint(jd_bp, url_prefix='/api/jd')
    app.register_blueprint(resume_bp, url_prefix='/api/resume')
    app.register_blueprint(candidate_bp, url_prefix='/api/candidates')
    app.register_blueprint(feedback_bp, url_prefix='/api/feedback')
    app.register_blueprint(email_bp, url_prefix='/api/email')
    
    @app.route('/')
    def index():
        return {"status": "online", "message": "HireAI API Backend is running."}
    
    # Initialize DB
    with app.app_context():
        db.create_all()
        
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
