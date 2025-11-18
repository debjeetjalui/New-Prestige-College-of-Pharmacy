# New Prestige College of Pharmacy Website

A comprehensive website for New Prestige College of Pharmacy built with HTML, CSS, JavaScript, PHP, and MySQL.

## Features

### Frontend
- **Responsive Design**: Mobile-first approach with modern UI/UX
- **Multi-page Website**: Home, About, Courses, Blog, Contact, Login, Registration
- **Course Information**: Detailed pages for M.Pharma, B.Pharma, and D.Pharma
- **Blog System**: Mission, Events Gallery, College & Student Achievements
- **Authentication**: Login and registration with OTP verification
- **Admin Dashboard**: User management and content administration

### Backend
- **PHP Backend**: RESTful API endpoints for all functionality
- **MySQL Database**: Comprehensive schema for users, courses, blog, events
- **OTP System**: Python-based OTP generation with email integration
- **Security**: Password hashing, input validation, SQL injection prevention

## Installation

### Prerequisites
- XAMPP (Apache, MySQL, PHP)
- Python 3.x (for OTP generation)

### Setup Instructions

1. **Install XAMPP**
   - Download and install XAMPP from https://www.apachefriends.org/
   - Start Apache and MySQL services

2. **Database Setup**
   - Open phpMyAdmin (http://localhost/phpmyadmin)
   - Import the database file: `database/pharmacy_college.sql`
   - This will create the database and all required tables with sample data

3. **File Setup**
   - Copy all project files to your XAMPP htdocs directory
   - Example: `C:\xampp\htdocs\pharmacy_college\`

4. **Python Setup** (for OTP generation)
   - Ensure Python 3.x is installed
   - The OTP generator script is in `python/otp_generator.py`
   - For email functionality, install required packages:
     ```bash
     pip install smtplib email
     ```

5. **Configuration**
   - Update database credentials in `php/config.php` if needed
   - Configure SMTP settings in `python/email_sender.py` for production

## Project Structure

```
pharmacy_college/
├── index.html              # Homepage
├── about.html              # About page
├── courses.html            # Courses page
├── blog.html               # Blog page
├── contact.html            # Contact page
├── login.html              # Login page
├── registration.html       # Registration page
├── styles/
│   ├── main.css           # Main stylesheet
│   ├── components.css     # Component styles
│   └── admin.css          # Admin dashboard styles
├── js/
│   ├── main.js            # Main JavaScript
│   ├── auth.js            # Authentication logic
│   ├── registration.js    # Registration logic
│   ├── blog.js            # Blog functionality
│   └── contact.js         # Contact form logic
├── php/
│   ├── config.php         # Database configuration
│   ├── auth/              # Authentication endpoints
│   ├── contact/           # Contact form handling
│   ├── courses/           # Course data endpoints
│   ├── blog/              # Blog endpoints
│   ├── events/            # Events endpoints
│   └── achievements/      # Achievements endpoints
├── python/
│   ├── otp_generator.py   # OTP generation
│   └── email_sender.py    # Email sending functionality
├── admin/
│   ├── dashboard.html     # Admin dashboard
│   └── js/admin.js        # Admin functionality
└── database/
    └── pharmacy_college.sql # Database schema and sample data
```

## Usage

### For Development
1. Start XAMPP services (Apache + MySQL)
2. Access the website at `http://localhost/pharmacy_college/`
3. Admin dashboard: `http://localhost/pharmacy_college/admin/dashboard.html`

### Default Admin Credentials
- **User ID**: admin001
- **Password**: admin123

### Course Information
- **M.Pharma**: 2-year postgraduate program
- **B.Pharma**: 4-year undergraduate program  
- **D.Pharma**: 2-year diploma program

## API Endpoints

### Authentication
- `POST /php/auth/login.php` - User login
- `POST /php/auth/register.php` - User registration
- `POST /php/auth/send_otp.php` - Send OTP for verification
- `POST /php/auth/verify_otp.php` - Verify OTP

### Contact
- `POST /php/contact/submit.php` - Submit contact form

### Courses
- `GET /php/courses/get_courses.php` - Get all courses

### Blog & Events
- `GET /php/blog/get_posts.php?category={category}` - Get blog posts
- `GET /php/events/get_events.php` - Get events
- `GET /php/achievements/get_achievements.php?category={category}` - Get achievements

## Database Schema

### Main Tables
- **users**: Student/user accounts
- **courses**: Course information and syllabus
- **otp_verifications**: OTP verification records
- **contact_submissions**: Contact form submissions
- **blog_posts**: Blog content
- **events**: College events
- **achievements**: College and student achievements
- **faculty**: Faculty information
- **enrollments**: Student course enrollments

## Security Features
- Password hashing using PHP's password_hash()
- SQL injection prevention with prepared statements
- OTP-based email verification
- Input validation and sanitization
- Session management for authentication

## Customization

### Adding New Courses
1. Insert course data into the `courses` table
2. Update the courses.html page with new course details
3. Add corresponding navigation links

### Modifying Design
- Update CSS variables in `styles/main.css` for color scheme
- Modify component styles in `styles/components.css`
- Update responsive breakpoints as needed

### Email Configuration
- Configure SMTP settings in `python/email_sender.py`
- Update email templates for branding
- Set up proper email service (Gmail, SendGrid, etc.)

## Production Deployment

1. **Security Hardening**
   - Remove demo OTP display from registration
   - Configure proper SMTP credentials
   - Enable HTTPS
   - Update database credentials
   - Add rate limiting for OTP requests

2. **Performance Optimization**
   - Enable gzip compression
   - Optimize images
   - Minify CSS/JS files
   - Configure caching headers

3. **Monitoring**
   - Set up error logging
   - Monitor database performance
   - Track user registration metrics

## Support

For technical support or questions about the pharmacy college website:
- Email: admin@newprestigepharmacy.edu
- Phone: (555) 123-4567

## License

© 2025 New Prestige College of Pharmacy. All rights reserved.