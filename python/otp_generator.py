#!/usr/bin/env python3
"""
OTP Generator for New Prestige College of Pharmacy
This script generates secure OTPs and can be integrated with PHP
"""

import random
import string
import sys
import json
from datetime import datetime, timedelta

def generate_otp(length=6):
    """Generate a random OTP of specified length"""
    return ''.join(random.choices(string.digits, k=length))

def generate_secure_otp():
    """Generate a more secure 6-digit OTP"""
    return f"{random.randint(100000, 999999)}"

def validate_otp_format(otp):
    """Validate OTP format"""
    return len(otp) == 6 and otp.isdigit()

def generate_otp_with_expiry(minutes=5):
    """Generate OTP with expiration time"""
    otp = generate_secure_otp()
    expiry = datetime.now() + timedelta(minutes=minutes)
    
    return {
        'otp': otp,
        'expires_at': expiry.isoformat(),
        'generated_at': datetime.now().isoformat()
    }

def main():
    """Main function for command line usage"""
    if len(sys.argv) > 1:
        if sys.argv[1] == '--json':
            # Return JSON format for PHP integration
            result = generate_otp_with_expiry()
            print(json.dumps(result))
        elif sys.argv[1] == '--simple':
            # Return simple OTP
            print(generate_secure_otp())
        else:
            print("Usage: python otp_generator.py [--json|--simple]")
    else:
        # Default behavior
        otp_data = generate_otp_with_expiry()
        print(f"Generated OTP: {otp_data['otp']}")
        print(f"Expires at: {otp_data['expires_at']}")

if __name__ == "__main__":
    main()