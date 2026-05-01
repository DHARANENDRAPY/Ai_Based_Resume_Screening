import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from flask import current_app


def send_email(to_address, subject, body):
    """
    Sends an email via Gmail SMTP (or any configured SMTP server).
    Returns (True, message) on success, (False, error_detail) on failure.
    """
    sender   = current_app.config.get('SMTP_USERNAME', '')
    password = current_app.config.get('SMTP_PASSWORD', '')
    server   = current_app.config.get('SMTP_SERVER', 'smtp.gmail.com')
    port     = int(current_app.config.get('SMTP_PORT', 587))

    # Check credentials are configured
    if not sender or sender in ('your-email@gmail.com', ''):
        return False, (
            "SMTP not configured. Open backend/.env and set SMTP_USERNAME "
            "to your Gmail address."
        )
    if not password or password in ('your-app-password', 'your-16-char-app-password', ''):
        return False, (
            "SMTP password not set. Open backend/.env and set SMTP_PASSWORD "
            "to your Gmail App Password (not your regular password). "
            "Generate one at: myaccount.google.com/security → App Passwords."
        )

    # Build email
    msg            = MIMEMultipart()
    msg['From']    = sender
    msg['To']      = to_address
    msg['Subject'] = subject
    msg.attach(MIMEText(body, 'plain'))

    try:
        with smtplib.SMTP(server, port, timeout=10) as smtp:
            smtp.ehlo()
            smtp.starttls()
            smtp.ehlo()
            smtp.login(sender, password)
            smtp.send_message(msg)
        print(f"[Email] Sent to {to_address} — Subject: {subject}")
        return True, f"Email sent successfully to {to_address}"
    except smtplib.SMTPAuthenticationError:
        return False, (
            "Gmail authentication failed. Make sure you are using a Gmail "
            "App Password, not your account password. Visit: "
            "myaccount.google.com/security → App Passwords"
        )
    except smtplib.SMTPRecipientsRefused:
        return False, f"Recipient address rejected by server: {to_address}"
    except smtplib.SMTPConnectError:
        return False, f"Could not connect to SMTP server ({server}:{port}). Check internet connection."
    except Exception as e:
        print(f"[Email] Failed: {e}")
        return False, str(e)
