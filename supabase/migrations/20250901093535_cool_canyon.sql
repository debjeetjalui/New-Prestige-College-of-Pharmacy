-- New Prestige College of Pharmacy Database
-- Created for XAMPP/MySQL setup

CREATE DATABASE IF NOT EXISTS pharmacy_college;
USE pharmacy_college;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    course ENUM('mpharma', 'bpharma', 'dpharma') NOT NULL,
    phone VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE
);

-- OTP verification table
CREATE TABLE IF NOT EXISTS otp_verifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) NOT NULL,
    otp VARCHAR(6) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    attempts INT DEFAULT 0
);

-- Contact form submissions
CREATE TABLE IF NOT EXISTS contact_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    status ENUM('new', 'in_progress', 'resolved') DEFAULT 'new',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Course information table
CREATE TABLE IF NOT EXISTS courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_code VARCHAR(20) UNIQUE NOT NULL,
    course_name VARCHAR(100) NOT NULL,
    duration VARCHAR(20) NOT NULL,
    description TEXT,
    eligibility TEXT,
    specializations JSON,
    syllabus JSON,
    fees DECIMAL(10,2),
    is_active BOOLEAN DEFAULT TRUE
);

-- Student enrollments
CREATE TABLE IF NOT EXISTS enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    enrollment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending', 'approved', 'rejected', 'completed') DEFAULT 'pending',
    academic_year VARCHAR(10),
    semester INT DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- Blog posts table
CREATE TABLE IF NOT EXISTS blog_posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    category ENUM('mission', 'events', 'college_achievements', 'student_achievements') NOT NULL,
    image_url VARCHAR(500),
    author VARCHAR(100),
    published_date DATE,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Events table
CREATE TABLE IF NOT EXISTS events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    event_time TIME,
    location VARCHAR(200),
    image_url VARCHAR(500),
    category VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Achievements table
CREATE TABLE IF NOT EXISTS achievements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    achievement_date DATE,
    category ENUM('college', 'student') NOT NULL,
    student_name VARCHAR(100),
    student_course VARCHAR(50),
    image_url VARCHAR(500),
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Faculty table
CREATE TABLE IF NOT EXISTS faculty (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    designation VARCHAR(100),
    department VARCHAR(100),
    qualification VARCHAR(200),
    experience_years INT,
    specialization VARCHAR(200),
    email VARCHAR(100),
    phone VARCHAR(15),
    image_url VARCHAR(500),
    bio TEXT,
    is_active BOOLEAN DEFAULT TRUE
);

-- Insert sample course data
INSERT INTO courses (course_code, course_name, duration, description, eligibility, specializations, syllabus, fees) VALUES
('MPHARMA', 'Master of Pharmacy', '2 Years', 'Advanced postgraduate program for pharmaceutical research and industry leadership.', 'B.Pharm degree from recognized university with minimum 55% marks', 
'["Pharmaceutics", "Pharmacology", "Pharmaceutical Chemistry", "Pharmacognosy"]',
'["Drug Delivery Systems", "Pharmacokinetics & Pharmacodynamics", "Clinical Pharmacy & Pharmacovigilance", "Quality Control and Quality Assurance", "Research Methodology & Thesis Work"]',
150000.00),

('BPHARMA', 'Bachelor of Pharmacy', '4 Years', 'Comprehensive undergraduate program in pharmaceutical sciences and practice.', '10+2 Science with Physics, Chemistry, Biology/Mathematics, minimum 45-50% marks',
'["Pharmaceutics", "Pharmaceutical Chemistry", "Pharmacology", "Clinical Pharmacy", "Industrial Pharmacy", "Pharmaceutical Analysis"]',
'["Human Anatomy and Physiology", "Pharmaceutical Chemistry", "Pharmacology", "Pharmaceutics", "Hospital and Clinical Pharmacy", "Biochemistry", "Pharmaceutical Microbiology"]',
80000.00),

('DPHARMA', 'Diploma in Pharmacy', '2 Years', 'Entry-level program for foundational pharmaceutical knowledge and practice.', '10+2 Science with Physics, Chemistry, Biology/Mathematics, minimum 40-50% marks',
'["Community & Retail Pharmacy", "Pharmaceutical Manufacturing", "Hospital and Clinical Pharmacy", "Quality Control", "Medical Billing & Coding"]',
'["Pharmaceutics", "Pharmaceutical Chemistry", "Biochemistry & Clinical Pathology", "Human Anatomy & Physiology", "Health Education & Community Pharmacy", "Pharmacognosy", "Drug Store & Business Management"]',
45000.00);

-- Insert sample blog posts
INSERT INTO blog_posts (title, content, category, image_url, author, published_date) VALUES
('Our Mission Statement', 'To provide comprehensive pharmaceutical education that prepares competent, ethical, and innovative pharmacy professionals who contribute to improving global healthcare outcomes.', 'mission', 'https://images.pexels.com/photos/356040/pexels-photo-356040.jpeg', 'Administration', '2024-01-15'),

('Annual Pharmacy Conference 2024', 'Our annual conference brought together industry experts, researchers, and students to discuss the latest advancements in pharmaceutical sciences.', 'events', 'https://images.pexels.com/photos/7034711/pexels-photo-7034711.jpeg', 'Event Team', '2024-12-15'),

('NAAC A+ Accreditation Achievement', 'New Prestige College of Pharmacy received the highest NAAC A+ accreditation for excellence in pharmaceutical education and infrastructure.', 'college_achievements', 'https://images.pexels.com/photos/3735747/pexels-photo-3735747.jpeg', 'Administration', '2024-03-20'),

('Student Research Excellence', 'Priya Sharma wins National Young Pharmacist Award for research in targeted drug delivery systems.', 'student_achievements', 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg', 'Academic Office', '2024-11-10');

-- Insert sample events
INSERT INTO events (title, description, event_date, location, image_url, category) VALUES
('Annual Pharmacy Conference 2024', 'Industry experts and students discuss pharmaceutical advancements', '2024-12-15', 'Main Auditorium', 'https://images.pexels.com/photos/7034711/pexels-photo-7034711.jpeg', 'conference'),
('Student Research Symposium', 'Students present innovative research projects', '2024-11-20', 'Research Center', 'https://images.pexels.com/photos/356040/pexels-photo-356040.jpeg', 'academic'),
('Community Health Camp', 'Free health screening and medication counseling', '2024-09-25', 'Community Center', 'https://images.pexels.com/photos/8867482/pexels-photo-8867482.jpeg', 'community'),
('Graduation Ceremony 2024', 'Celebrating achievements of graduating students', '2024-08-15', 'College Campus', 'https://images.pexels.com/photos/5668858/pexels-photo-5668858.jpeg', 'graduation');

-- Insert sample achievements
INSERT INTO achievements (title, description, achievement_date, category, student_name, student_course) VALUES
('NAAC A+ Accreditation', 'Highest accreditation for excellence in pharmaceutical education', '2024-03-01', 'college', NULL, NULL),
('Best Pharmacy College Award', 'Recognized by State Pharmaceutical Council', '2023-12-01', 'college', NULL, NULL),
('National Young Pharmacist Award', 'Research in targeted drug delivery systems', '2024-11-10', 'student', 'Priya Sharma', 'M.Pharma'),
('State Topper Achievement', 'D.Pharma examinations with 98% marks', '2024-06-15', 'student', 'Anjali Patel', 'D.Pharma'),
('Research Publication', 'International pharmaceutical journal publication', '2024-09-20', 'student', 'Vikash Singh', 'M.Pharma'),
('Best Student Entrepreneur', 'Innovative pharmacy management app development', '2023-11-25', 'student', 'Sneha Gupta', 'B.Pharma');

-- Insert sample faculty
INSERT INTO faculty (name, designation, department, qualification, experience_years, specialization, email) VALUES
('Dr. Rajesh Kumar', 'Principal & Professor', 'Pharmaceutics', 'M.Pharm, Ph.D', 15, 'Drug Delivery Systems', 'principal@newprestigepharmacy.edu'),
('Dr. Priya Sharma', 'Professor', 'Pharmacology', 'M.Pharm, Ph.D', 12, 'Clinical Pharmacology', 'priya.sharma@newprestigepharmacy.edu'),
('Dr. Amit Patel', 'Associate Professor', 'Pharmaceutical Chemistry', 'M.Pharm, Ph.D', 10, 'Medicinal Chemistry', 'amit.patel@newprestigepharmacy.edu'),
('Dr. Sunita Singh', 'Assistant Professor', 'Pharmacognosy', 'M.Pharm', 8, 'Natural Products', 'sunita.singh@newprestigepharmacy.edu'),
('Dr. Vikram Gupta', 'Associate Professor', 'Pharmaceutics', 'M.Pharm, Ph.D', 9, 'Formulation Development', 'vikram.gupta@newprestigepharmacy.edu');

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_user_id ON users(user_id);
CREATE INDEX idx_otp_email ON otp_verifications(email);
CREATE INDEX idx_otp_expires ON otp_verifications(expires_at);
CREATE INDEX idx_contact_status ON contact_submissions(status);
CREATE INDEX idx_blog_category ON blog_posts(category);
CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_achievements_category ON achievements(category);

-- Create admin user (password: admin123)
INSERT INTO users (user_id, full_name, email, password, course, email_verified) VALUES
('admin001', 'Administrator', 'admin@newprestigepharmacy.edu', 'admin123', 'mpharma', TRUE);