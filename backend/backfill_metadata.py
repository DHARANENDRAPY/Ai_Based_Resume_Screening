import os
import sys
from app import create_app
from models.database import db
from models.candidate_model import Candidate
from utils.metadata_extractor import extract_email, extract_name

app = create_app()

def backfill_metadata():
    with app.app_context():
        # Get candidates with missing email or name
        candidates = Candidate.query.filter((Candidate.email == "") | (Candidate.name == "Unknown Candidate")).all()
        print(f"Found {len(candidates)} candidates needing metadata backfill.")
        
        updated_count = 0
        for c in candidates:
            if not c.raw_text:
                continue
            
            email = extract_email(c.raw_text)
            name = extract_name(c.raw_text)
            
            changed = False
            if not c.email and email:
                c.email = email
                changed = True
            if c.name == "Unknown Candidate" and name != "Unknown Candidate":
                c.name = name
                changed = True
            
            if changed:
                updated_count += 1
                if updated_count % 10 == 0:
                    print(f"Updated {updated_count} candidates...")
        
        db.session.commit()
        print(f"Backfill complete. Updated {updated_count} candidates.")

if __name__ == "__main__":
    backfill_metadata()
