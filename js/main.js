// Main navigation functionality
document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        const navLinks = navMenu.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // Update nav based on auth state
    updateAuthNavigation();
    // Re-run when storage changes or page becomes visible
    window.addEventListener('storage', updateAuthNavigation);
    document.addEventListener('visibilitychange', function() {
        if (!document.hidden) updateAuthNavigation();
    });

    // Smooth scrolling for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Download button functionality
    const downloadBtns = document.querySelectorAll('.download-btn');
    downloadBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Simulate download
            const courseName = this.closest('.course-detail').querySelector('h2').textContent;
            alert(`Downloading ${courseName} syllabus...`);
            
            // In a real application, this would trigger a file download
            // For demonstration purposes, we'll just show an alert
        });
    });
});

// Utility functions
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background-color: ${type === 'success' ? 'var(--success-color)' : 'var(--error-color)'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        box-shadow: var(--shadow-lg);
        z-index: 1001;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Auth-aware nav label
function updateAuthNavigation() {
    const navMenu = document.getElementById('navMenu');
    if (!navMenu) return;
    const userDataRaw = sessionStorage.getItem('userData');
    const user = userDataRaw ? JSON.parse(userDataRaw) : null;

    // Replace Login/Register links with user name + Profile/Logout
    const anchors = Array.from(navMenu.querySelectorAll('a'));
    const loginLink = anchors.find(a => a.textContent.trim() === 'Login') || anchors.find(a => /login\.html$/i.test(a.getAttribute('href') || ''));
    const registerLink = anchors.find(a => a.textContent.trim() === 'Register') || anchors.find(a => /registration\.html$/i.test(a.getAttribute('href') || ''));

    if (user && user.full_name) {
        if (loginLink) loginLink.remove();
        if (registerLink) registerLink.remove();

        let profileAnchor = Array.from(navMenu.querySelectorAll('a')).find(a => a.getAttribute('data-nav-user') === '1');
        if (!profileAnchor) {
            profileAnchor = document.createElement('a');
            profileAnchor.className = 'nav-link btn-outline';
            profileAnchor.setAttribute('data-nav-user', '1');
            profileAnchor.href = 'profile.html';
            navMenu.appendChild(profileAnchor);
        }
        profileAnchor.textContent = user.full_name.split(' ')[0];

        let logoutAnchor = Array.from(navMenu.querySelectorAll('a')).find(a => a.getAttribute('data-nav-logout') === '1');
        if (!logoutAnchor) {
            logoutAnchor = document.createElement('a');
            logoutAnchor.className = 'nav-link';
            logoutAnchor.setAttribute('data-nav-logout', '1');
            logoutAnchor.href = '#';
            logoutAnchor.addEventListener('click', function(e) {
                e.preventDefault();
                if (!confirm('Are you sure you want to logout?')) return;
                fetch('php/auth/logout.php', { method: 'POST' }).finally(() => {
                    sessionStorage.removeItem('userData');
                    window.location.href = 'login.html';
                });
            });
            navMenu.appendChild(logoutAnchor);
        }
        logoutAnchor.textContent = 'Logout';
    } else {
        // If logged out, ensure Login/Register exist at end
        let hasLogin = anchors.some(a => a.textContent.trim() === 'Login');
        let hasRegister = anchors.some(a => a.textContent.trim() === 'Register');
        if (!hasLogin) {
            const a = document.createElement('a');
            a.className = 'nav-link btn-outline';
            a.href = 'login.html';
            a.textContent = 'Login';
            navMenu.appendChild(a);
        }
        if (!hasRegister) {
            const a = document.createElement('a');
            a.className = 'nav-link btn-primary';
            a.href = 'registration.html';
            a.textContent = 'Register';
            navMenu.appendChild(a);
        }
    }
}

// Simulated database functionality
class SimpleDB {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('pharmacy_users') || '[]');
        this.otpStore = JSON.parse(localStorage.getItem('pharmacy_otps') || '{}');
    }

    saveUsers() {
        localStorage.setItem('pharmacy_users', JSON.stringify(this.users));
    }

    saveOtps() {
        localStorage.setItem('pharmacy_otps', JSON.stringify(this.otpStore));
    }

    addUser(user) {
        this.users.push({
            ...user,
            id: Date.now().toString(),
            createdAt: new Date().toISOString()
        });
        this.saveUsers();
    }

    findUser(userId, password) {
        return this.users.find(user => 
            (user.userId === userId || user.email === userId) && 
            user.password === password
        );
    }

    userExists(email) {
        return this.users.find(user => user.email === email);
    }

    generateOTP() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    storeOTP(email, otp) {
        this.otpStore[email] = {
            otp: otp,
            timestamp: Date.now(),
            used: false
        };
        this.saveOtps();
    }

    verifyOTP(email, otp) {
        const storedOTP = this.otpStore[email];
        if (!storedOTP) return false;
        
        // Check if OTP is expired (5 minutes)
        const isExpired = Date.now() - storedOTP.timestamp > 5 * 60 * 1000;
        if (isExpired || storedOTP.used) return false;
        
        if (storedOTP.otp === otp) {
            storedOTP.used = true;
            this.saveOtps();
            return true;
        }
        
        return false;
    }
}

// Initialize database
window.pharmacyDB = new SimpleDB();