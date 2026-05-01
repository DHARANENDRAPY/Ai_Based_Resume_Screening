import os
import uuid
from werkzeug.utils import secure_filename
from flask import current_app

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']

def save_uploaded_file(file):
    """
    Saves an uploaded file with a unique UUID prefix to prevent collisions.
    Returns the absolute path to the saved file.
    """
    if file and allowed_file(file.filename):
        original_filename = secure_filename(file.filename)
        # Prepend UUID
        unique_filename = f"{uuid.uuid4().hex}_{original_filename}"
        
        save_path = os.path.join(current_app.config['UPLOAD_FOLDER'], unique_filename)
        file.save(save_path)
        
        return save_path
    return None
