#!/usr/bin/env python3
"""
Email sender for OTP verification
New Prestige College of Pharmacy
"""

import smtplib
import sys
import json
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime

class EmailSender:
    def __init__(self, smtp_server="smtp.gmail.com", smtp_port=587):
        self.smtp_server = smtp_server
        self.smtp_port = smtp_port
        
    def send_otp_email(self, recipient_email, otp, recipient_name, sender_email, sender_password):
        """Send OTP verification email"""
        
        subject = "OTP Verification - New Prestige College of Pharmacy"
        
        # HTML email template
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #1e40af, #059669); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }}
                .otp-box {{ background: white; border: 2px solid #1e40af; border-radius: 10px; padding: 20px; text-align: center; margin: 20px 0; }}
                .otp-code {{ font-size: 32px; font-weight: bold; color: #1e40af; letter-spacing: 5px; }}
                .footer {{ text-align: center; margin-top: 20px; color: #666; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>New Prestige College of Pharmacy</h1>
                    <p>Email Verification</p>
                </div>
                <div class="content">
                    <h2>Hello {recipient_name},</h2>
                    <p>Thank you for registering with New Prestige College of Pharmacy. To complete your registration, please use the following OTP:</p>
                    
                    <div class="otp-box">
                        <p>Your verification code is:</p>
                        <div class="otp-code">{otp}</div>
                        <p><strong>This OTP will expire in 5 minutes</strong></p>
                    </div>
                    
                    <p>If you didn't request this verification, please ignore this email.</p>
                    
                    <div class="footer">
                        <p>Best regards,<br>New Prestige College of Pharmacy<br>Admissions Team</p>
                        <p>📧 admissions@newprestigepharmacy.edu | 📞 (555) 123-4567</p>
                    </div>
                </div>
            </div>
        </body>
        </html>
        """
        
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = sender_email
            msg['To'] = recipient_email
            
            # Add HTML content
            html_part = MIMEText(html_body, 'html')
            msg.attach(html_part)
            
            # Send email
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(sender_email, sender_password)
            server.send_message(msg)
            server.quit()
            
            return True
            
        except Exception as e:
            print(f"Error sending email: {str(e)}", file=sys.stderr)
            return False

def main():
    """Command line interface"""
    if len(sys.argv) < 4:
        print("Usage: python email_sender.py <recipient_email> <otp> <recipient_name> [sender_email] [sender_password]")
        sys.exit(1)
    
    recipient_email = sys.argv[1]
    otp = sys.argv[2]
    recipient_name = sys.argv[3]
    sender_email = sys.argv[4] if len(sys.argv) > 4 else "debjeetjalui897@gmail.com"
    sender_password = sys.argv[5] if len(sys.argv) > 5 else "uelh xtow wqmd njgg"
    
    email_sender = EmailSender()
    success = email_sender.send_otp_email(recipient_email, otp, recipient_name, sender_email, sender_password)
    
    result = {
        'success': success,
        'timestamp': datetime.now().isoformat(),
        'recipient': recipient_email
    }
    
    print(json.dumps(result))

if __name__ == "__main__":
    main()