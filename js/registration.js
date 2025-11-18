// Registration functionality
document.addEventListener('DOMContentLoaded', function() {
    const registrationForm = document.getElementById('registrationForm');
    const sendOtpBtn = document.getElementById('sendOtpBtn');
    const registerBtn = document.getElementById('registerBtn');
    const otpGroup = document.getElementById('otpGroup');
    const newPasswordToggle = document.getElementById('newPasswordToggle');
    const newPasswordInput = document.getElementById('newPassword');
    const agreeTerms = document.getElementById('agreeTerms');

    let otpSent = false;
    let otpVerified = false;

    // Password toggle
    if (newPasswordToggle && newPasswordInput) {
        newPasswordToggle.addEventListener('click', function() {
            const type = newPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            newPasswordInput.setAttribute('type', type);
            
            const icon = type === 'password' ? 
                '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>' :
                '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';
            
            this.querySelector('svg').innerHTML = icon;
        });
    }

    // Password strength checker
    if (newPasswordInput) {
        newPasswordInput.addEventListener('input', function() {
            const password = this.value;
            const strengthIndicator = document.getElementById('passwordStrength');
            
            if (password.length === 0) {
                strengthIndicator.textContent = '';
                strengthIndicator.className = 'password-strength';
                return;
            }
            
            let strength = 0;
            if (password.length >= 8) strength++;
            if (/[A-Z]/.test(password)) strength++;
            if (/[a-z]/.test(password)) strength++;
            if (/[0-9]/.test(password)) strength++;
            if (/[^A-Za-z0-9]/.test(password)) strength++;
            
            if (strength < 3) {
                strengthIndicator.textContent = 'Weak password';
                strengthIndicator.className = 'password-strength weak';
            } else if (strength < 4) {
                strengthIndicator.textContent = 'Medium strength';
                strengthIndicator.className = 'password-strength medium';
            } else {
                strengthIndicator.textContent = 'Strong password';
                strengthIndicator.className = 'password-strength strong';
            }
        });
    }

    // Terms agreement checker
    if (agreeTerms) {
        agreeTerms.addEventListener('change', function() {
            updateRegisterButton();
        });
    }

    // Send OTP functionality
    if (sendOtpBtn) {
        sendOtpBtn.addEventListener('click', function() {
            const email = document.getElementById('email').value;
            const name = document.getElementById('fullName').value;
            
            clearErrors();
            
            if (!name) {
                showFieldError('fullName', 'Name is required to send OTP');
                return;
            }
            
            if (!email) {
                showFieldError('email', 'Email is required to send OTP');
                return;
            }
            
            if (!isValidEmail(email)) {
                showFieldError('email', 'Please enter a valid email address');
                return;
            }

            // Send OTP request to server
            this.textContent = 'Sending OTP...';
            this.disabled = true;

            fetch('php/auth/send_otp.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    name: name
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Show OTP field
                    otpGroup.style.display = 'block';
                    otpSent = true;
                    
                    // Show success message
                    showNotification('OTP sent to your email! Please check your inbox.');
                    
                    // Start countdown timer
                    startOtpTimer();
                    
                    this.textContent = 'OTP Sent';
                    this.style.backgroundColor = 'var(--success-color)';
                    
                    // Show demo OTP if available (for development)
                    if (data.demo_otp) {
                        showNotification(`Demo OTP: ${data.demo_otp} (Check your email for the actual OTP)`, 'info');
                    }
                    
                    updateRegisterButton();
                } else {
                    throw new Error(data.error || 'Failed to send OTP');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification(error.message || 'Failed to send OTP. Please try again.', 'error');
                this.textContent = 'Send OTP to Email';
                this.disabled = false;
                this.style.backgroundColor = '';
            });
        });
    }

    // OTP verification
    const otpInput = document.getElementById('otp');
    if (otpInput) {
        otpInput.addEventListener('input', function() {
            const otp = this.value;
            const email = document.getElementById('email').value;
            
            if (otp.length === 6) {
                // Verify OTP with server
                fetch('php/auth/verify_otp.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        email: email,
                        otp: otp
                    })
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        otpVerified = true;
                        this.style.borderColor = 'var(--success-color)';
                        showNotification('OTP verified successfully!');
                        updateRegisterButton();
                    } else {
                        otpVerified = false;
                        this.style.borderColor = 'var(--error-color)';
                        showFieldError('otp', data.error || 'Invalid OTP');
                        updateRegisterButton();
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                        // Show debug OTP if available (for development only)
                        if (data.debug_otp) {
                            console.log('Debug OTP:', data.debug_otp);
                            showNotification(`Development Mode - OTP: ${data.debug_otp}`, 'info');
                        }
                    updateRegisterButton();
                });
            } else {
                otpVerified = false;
                this.style.borderColor = 'var(--gray-300)';
                updateRegisterButton();
            }
        });
    }

    // Registration form submission
    if (registrationForm) {
        registrationForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const data = {
                fullName: formData.get('fullName'),
                email: formData.get('email'),
                password: formData.get('newPassword'),
                confirmPassword: formData.get('confirmPassword'),
                course: formData.get('course')
            };

            clearErrors();
            
            // Validate form
            if (!validateRegistrationForm(data)) return;
            
            if (!otpVerified) {
                showFieldError('otp', 'Please verify your email with OTP first');
                return;
            }

            // Submit registration
            registerBtn.textContent = 'Creating Account...';
            registerBtn.disabled = true;

            fetch('php/auth/register.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Show the specific success message from the server
                    const successMessage = data.message || 'Registered successfully! Check your email.';
                    showNotification(successMessage, 'success');
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 3000);
                } else {
                    throw new Error(data.error || 'Registration failed');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification(error.message || 'Registration failed. Please try again.', 'error');
                registerBtn.textContent = 'Create Account';
                registerBtn.disabled = false;
            });
        });
    }

    function validateRegistrationForm(data) {
        let isValid = true;

        if (!data.fullName) {
            showFieldError('fullName', 'Full name is required');
            isValid = false;
        }

        if (!data.email) {
            showFieldError('email', 'Email is required');
            isValid = false;
        } else if (!isValidEmail(data.email)) {
            showFieldError('email', 'Please enter a valid email address');
            isValid = false;
        }

        if (!data.password) {
            showFieldError('newPassword', 'Password is required');
            isValid = false;
        } else if (data.password.length < 8) {
            showFieldError('newPassword', 'Password must be at least 8 characters');
            isValid = false;
        }

        if (data.password !== data.confirmPassword) {
            showFieldError('confirmPassword', 'Passwords do not match');
            isValid = false;
        }

        if (!data.course) {
            showNotification('Please select a course', 'error');
            isValid = false;
        }

        return isValid;
    }

    function startOtpTimer() {
        const timerElement = document.getElementById('otpTimer');
        let timeLeft = 300; // 5 minutes

        const timer = setInterval(() => {
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            timerElement.textContent = `OTP expires in ${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            timeLeft--;
            
            if (timeLeft < 0) {
                clearInterval(timer);
                timerElement.textContent = 'OTP expired. Please request a new one.';
                timerElement.style.color = 'var(--error-color)';
                
                // Reset OTP functionality
                otpSent = false;
                otpVerified = false;
                sendOtpBtn.textContent = 'Send OTP to Email';
                sendOtpBtn.disabled = false;
                sendOtpBtn.style.backgroundColor = '';
                otpGroup.style.display = 'none';
                updateRegisterButton();
            }
        }, 1000);
    }

    function updateRegisterButton() {
        if (registerBtn) {
            const termsAccepted = agreeTerms ? agreeTerms.checked : false;
            registerBtn.disabled = !(otpSent && otpVerified && termsAccepted);
        }
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function showFieldError(fieldId, message) {
        const errorElement = document.getElementById(fieldId + 'Error');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
        }
    }

    function clearErrors() {
        const errorElements = document.querySelectorAll('.error-message');
        errorElements.forEach(element => {
            element.classList.remove('show');
            element.textContent = '';
        });
    }

    function showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        const bgColor = type === 'success' ? 'var(--success-color)' : 
                       type === 'error' ? 'var(--error-color)' : 
                       type === 'info' ? 'var(--primary-color)' : 'var(--success-color)';
        
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background-color: ${bgColor};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: var(--shadow-lg);
            z-index: 1001;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 400px;
            word-wrap: break-word;
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 5 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }
});