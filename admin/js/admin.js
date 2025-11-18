// Admin Dashboard Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize admin dashboard
    loadDashboardData();
    setupNavigation();
});

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.admin-section');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const targetSection = this.getAttribute('href').substring(1);
            
            // Update navigation
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Update sections
            sections.forEach(section => section.classList.remove('active'));
            document.getElementById(targetSection).classList.add('active');
            
            // Load section data
            loadSectionData(targetSection);
        });
    });
}

function loadDashboardData() {
    // Load dashboard statistics
    const users = JSON.parse(localStorage.getItem('pharmacy_users') || '[]');
    const contacts = JSON.parse(localStorage.getItem('pharmacy_contacts') || '[]');
    
    document.getElementById('totalStudents').textContent = users.length;
    document.getElementById('newRegistrations').textContent = users.filter(u => {
        const created = new Date(u.createdAt);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return created > weekAgo;
    }).length;
    document.getElementById('contactMessages').textContent = contacts.length;
}

function loadSectionData(section) {
    switch(section) {
        case 'users':
            loadUsers();
            break;
        case 'courses':
            loadCourses();
            break;
        case 'contact':
            loadContactMessages();
            break;
    }
}

function loadUsers() {
    const users = JSON.parse(localStorage.getItem('pharmacy_users') || '[]');
    const tbody = document.getElementById('usersTableBody');
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.userId}</td>
            <td>${user.fullName}</td>
            <td>${user.email}</td>
            <td>${user.course.toUpperCase()}</td>
            <td><span class="status-badge active">Active</span></td>
            <td>
                <button class="btn-small btn-outline" onclick="viewUser('${user.id}')">View</button>
                <button class="btn-small btn-danger" onclick="deleteUser('${user.id}')">Delete</button>
            </td>
        </tr>
    `).join('');
}

function loadCourses() {
    const courses = [
        {
            code: 'MPHARMA',
            name: 'Master of Pharmacy',
            duration: '2 Years',
            students: 45,
            status: 'active'
        },
        {
            code: 'BPHARMA',
            name: 'Bachelor of Pharmacy',
            duration: '4 Years',
            students: 120,
            status: 'active'
        },
        {
            code: 'DPHARMA',
            name: 'Diploma in Pharmacy',
            duration: '2 Years',
            students: 80,
            status: 'active'
        }
    ];

    const container = document.getElementById('coursesContainer');
    container.innerHTML = courses.map(course => `
        <div class="course-admin-card">
            <div class="course-admin-header">
                <h3>${course.name}</h3>
                <span class="status-badge ${course.status}">${course.status}</span>
            </div>
            <div class="course-admin-details">
                <p><strong>Code:</strong> ${course.code}</p>
                <p><strong>Duration:</strong> ${course.duration}</p>
                <p><strong>Enrolled Students:</strong> ${course.students}</p>
            </div>
            <div class="course-admin-actions">
                <button class="btn btn-outline" onclick="editCourse('${course.code}')">Edit</button>
                <button class="btn btn-primary" onclick="viewEnrollments('${course.code}')">View Enrollments</button>
            </div>
        </div>
    `).join('');
}

function loadContactMessages() {
    const messages = JSON.parse(localStorage.getItem('pharmacy_contacts') || '[]');
    const container = document.getElementById('messagesContainer');
    
    container.innerHTML = messages.map(message => `
        <div class="message-card">
            <div class="message-header">
                <h4>${message.name}</h4>
                <span class="status-badge ${message.status || 'new'}">${message.status || 'new'}</span>
            </div>
            <div class="message-details">
                <p><strong>Email:</strong> ${message.email}</p>
                <p><strong>Subject:</strong> ${message.subject}</p>
                <p><strong>Phone:</strong> ${message.phone || 'Not provided'}</p>
                <p><strong>Message:</strong> ${message.message}</p>
                <p><strong>Date:</strong> ${new Date(message.timestamp).toLocaleDateString()}</p>
            </div>
            <div class="message-actions">
                <button class="btn btn-outline" onclick="replyMessage('${message.email}')">Reply</button>
                <button class="btn btn-secondary" onclick="markResolved('${message.id}')">Mark Resolved</button>
            </div>
        </div>
    `).join('');
}

function viewUser(userId) {
    alert(`Viewing user details for ID: ${userId}`);
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        let users = JSON.parse(localStorage.getItem('pharmacy_users') || '[]');
        users = users.filter(user => user.id !== userId);
        localStorage.setItem('pharmacy_users', JSON.stringify(users));
        loadUsers();
        showNotification('User deleted successfully');
    }
}

function editCourse(courseCode) {
    alert(`Editing course: ${courseCode}`);
}

function viewEnrollments(courseCode) {
    alert(`Viewing enrollments for: ${courseCode}`);
}

function addCourse() {
    alert('Add new course functionality would open a modal form');
}

function exportUsers() {
    const users = JSON.parse(localStorage.getItem('pharmacy_users') || '[]');
    const csv = 'User ID,Name,Email,Course,Created At\n' + 
                users.map(u => `${u.userId},${u.fullName},${u.email},${u.course},${u.createdAt}`).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users_export.csv';
    a.click();
    window.URL.revokeObjectURL(url);
}

function replyMessage(email) {
    alert(`Opening email client to reply to: ${email}`);
}

function markResolved(messageId) {
    let messages = JSON.parse(localStorage.getItem('pharmacy_contacts') || '[]');
    const message = messages.find(m => m.id === messageId);
    if (message) {
        message.status = 'resolved';
        localStorage.setItem('pharmacy_contacts', JSON.stringify(messages));
        loadContactMessages();
        showNotification('Message marked as resolved');
    }
}

function filterMessages() {
    const filter = document.getElementById('messageFilter').value;
    // Implementation for filtering messages
    loadContactMessages();
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = '../login.html';
    }
}