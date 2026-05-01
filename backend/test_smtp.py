"""Quick SMTP test — run from backend/"""
import sys, os
sys.path.insert(0, os.getcwd())

# Load .env
from dotenv import load_dotenv
load_dotenv(os.path.join(os.getcwd(), '.env'), override=True)

smtp_user = os.environ.get('SMTP_USERNAME', '')
smtp_pass = os.environ.get('SMTP_PASSWORD', '')
smtp_host = os.environ.get('SMTP_SERVER', 'smtp.gmail.com')
smtp_port = int(os.environ.get('SMTP_PORT', 587))

print(f"SMTP Server : {smtp_host}:{smtp_port}")
print(f"SMTP User   : {smtp_user}")
print(f"Password set: {'YES (' + str(len(smtp_pass)) + ' chars)' if smtp_pass else 'NO'}")
print()

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

try:
    print("Connecting to Gmail SMTP...")
    with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as smtp:
        smtp.ehlo()
        smtp.starttls()
        smtp.ehlo()
        print("Logging in...")
        smtp.login(smtp_user, smtp_pass)

        # Send test email to self
        msg = MIMEMultipart()
        msg['From']    = smtp_user
        msg['To']      = smtp_user   # send to self as a test
        msg['Subject'] = "HireAI - SMTP Test Successful"
        msg.attach(MIMEText(
            "This is an automated test from HireAI.\n\n"
            "Your Gmail SMTP is configured correctly and emails will be delivered!", 'plain'
        ))
        smtp.send_message(msg)

    print()
    print("SUCCESS! Test email sent to:", smtp_user)
    print("Check your inbox to confirm.")

except smtplib.SMTPAuthenticationError as e:
    print(f"AUTH FAILED: {e}")
    print("Make sure you used a Gmail App Password, not your account password.")
    print("Get one at: myaccount.google.com/security -> App passwords")
except Exception as e:
    print(f"FAILED: {e}")
