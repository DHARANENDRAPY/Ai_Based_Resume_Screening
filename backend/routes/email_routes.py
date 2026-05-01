from flask import Blueprint, request, jsonify
from services.email_sender import send_email

email_bp = Blueprint('email', __name__)

@email_bp.route('/send', methods=['POST'])
def handle_send_email():
    data = request.json
    to_address = data.get('email')
    subject = data.get('subject', 'Update on your application with HireAI')
    body = data.get('body')
    
    if not to_address or not body:
        return jsonify({"error": "Missing email or body in request"}), 400
        
    success, message = send_email(to_address, subject, body)
    
    if success:
        return jsonify({"message": message}), 200
    else:
        return jsonify({"error": message}), 500
