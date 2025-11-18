// Profile page functionality
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    checkAuthentication();
    
    // Load user profile data
    loadUserProfile();
    
    // Setup tab navigation
    setupTabNavigation();
    
    // Setup form handlers
    setupFormHandlers();
});

function checkAuthentication() {
    // Check if user is logged in (you can implement session checking here)
    const userData = sessionStorage.getItem('userData');
    if (!userData) {
        alert('Please login first to access your profile.');
        window.location.href = 'login.html';
        return;
    }
    return JSON.parse(userData);
}

function loadUserProfile() {
    // Get user data from session storage (in a real app, fetch from server)
    const userData = checkAuthentication();
    if (!userData) return;
    
    if (userData.user_id) {
        // Populate profile information
        document.getElementById('profileName').textContent = userData.full_name || 'Student Name';
        document.getElementById('profileEmail').textContent = userData.email || 'student@email.com';
        document.getElementById('profileCourse').textContent = getCourseDisplayName(userData.course) || 'Course';
        
        // Populate form fields
        document.getElementById('fullName').value = userData.full_name || '';
        document.getElementById('userId').value = userData.user_id || '';
        document.getElementById('email').value = userData.email || '';
        document.getElementById('phone').value = userData.phone || '';
        document.getElementById('dateOfBirth').value = userData.date_of_birth || '';
        document.getElementById('gender').value = userData.gender || '';
        document.getElementById('address').value = userData.address || '';
        
        // Academic information
        document.getElementById('currentCourse').textContent = getCourseDisplayName(userData.course) || 'Not enrolled';
        document.getElementById('courseDuration').textContent = getCourseDuration(userData.course) || '';
        document.getElementById('enrollmentDate').textContent = formatDate(userData.created_at) || 'N/A';
        
        // Generate avatar initials
        generateAvatar(userData.full_name || 'Student');
    } else {
        alert('Unable to load profile data. Please login again.');
        window.location.href = 'login.html';
    }
}

function setupTabNavigation() {
    const menuItems = document.querySelectorAll('.menu-item');
    const tabPanels = document.querySelectorAll('.tab-panel');
    
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const targetTab = this.getAttribute('data-tab');
            
            // Update active menu item
            menuItems.forEach(mi => mi.classList.remove('active'));
            this.classList.add('active');
            
            // Update active tab panel
            tabPanels.forEach(panel => panel.classList.remove('active'));
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

function setupFormHandlers() {
    // Personal information form
    const editPersonalBtn = document.getElementById('editPersonalBtn');
    const cancelPersonalBtn = document.getElementById('cancelPersonalBtn');
    const personalForm = document.getElementById('personalForm');
    const personalActions = document.getElementById('personalActions');
    
    editPersonalBtn.addEventListener('click', function() {
        toggleEditMode(true);
    });
    
    cancelPersonalBtn.addEventListener('click', function() {
        toggleEditMode(false);
        loadUserProfile(); // Reload original data
    });
    
    personalForm.addEventListener('submit', function(e) {
        e.preventDefault();
        updatePersonalInfo();
    });
    
    // Password form
    const passwordForm = document.getElementById('passwordForm');
    const newPasswordInput = document.getElementById('newPassword');
    
    newPasswordInput.addEventListener('input', function() {
        checkPasswordStrength(this.value);
    });
    
    passwordForm.addEventListener('submit', function(e) {
        e.preventDefault();
        updatePassword();
    });
}

function toggleEditMode(isEdit) {
    const readonlyFields = ['phone', 'dateOfBirth', 'address'];
    const disabledFields = ['gender'];
    const personalActions = document.getElementById('personalActions');
    const editBtn = document.getElementById('editPersonalBtn');
    
    readonlyFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.readOnly = !isEdit;
        }
    });
    
    disabledFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.disabled = !isEdit;
        }
    });
    
    personalActions.style.display = isEdit ? 'flex' : 'none';
    editBtn.style.display = isEdit ? 'none' : 'inline-block';
}

function updatePersonalInfo() {
    const formData = new FormData(document.getElementById('personalForm'));
    const data = Object.fromEntries(formData.entries());
    
    // In a real application, send this data to the server
    fetch('php/profile/update_personal.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Profile updated successfully!');
            toggleEditMode(false);
            
            // Update session storage
            const userData = JSON.parse(sessionStorage.getItem('userData') || '{}');
            Object.assign(userData, data);
            sessionStorage.setItem('userData', JSON.stringify(userData));
        } else {
            throw new Error(data.error || 'Update failed');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification(error.message || 'Failed to update profile', 'error');
    });
}

function updatePassword() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (newPassword !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    if (newPassword.length < 8) {
        showNotification('Password must be at least 8 characters long', 'error');
        return;
    }
    
    // In a real application, send this data to the server
    fetch('php/profile/update_password.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            currentPassword: currentPassword,
            newPassword: newPassword
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Password updated successfully!');
            document.getElementById('passwordForm').reset();
            document.getElementById('passwordStrength').textContent = '';
        } else {
            throw new Error(data.error || 'Password update failed');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification(error.message || 'Failed to update password', 'error');
    });
}

function checkPasswordStrength(password) {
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
}

function generateAvatar(name) {
    const avatarPlaceholder = document.getElementById('avatarPlaceholder');
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    
    avatarPlaceholder.innerHTML = `<span style="font-size: 24px; font-weight: 600;">${initials}</span>`;
    avatarPlaceholder.style.background = `linear-gradient(135deg, ${getColorFromName(name)}, ${getColorFromName(name + '2')})`;
}

function getColorFromName(name) {
    const colors = ['#1e40af', '#059669', '#dc2626', '#7c3aed', '#ea580c', '#0891b2'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
}

function getCourseDisplayName(course) {
    const courseNames = {
        'mpharma': 'M.Pharma',
        'bpharma': 'B.Pharma',
        'dpharma': 'D.Pharma'
    };
    return courseNames[course] || course;
}

function getCourseDuration(course) {
    const durations = {
        'mpharma': '2 Years',
        'bpharma': '4 Years',
        'dpharma': '2 Years'
    };
    return durations[course] || '';
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('userData');
        window.location.href = 'login.html';
    }
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    const bgColor = type === 'success' ? 'var(--success-color)' : 'var(--error-color)';
    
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
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}