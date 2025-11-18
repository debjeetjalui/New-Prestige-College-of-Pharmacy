<?php
// Disable error display and enable error logging
ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);

require_once '../config.php';

header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Invalid JSON input');
    }
    
    $fullName = trim($input['fullName'] ?? '');
    $email = trim($input['email'] ?? '');
    $password = $input['password'] ?? '';
    $course = $input['course'] ?? '';

    // Validation
    if (empty($fullName) || empty($email) || empty($password) || empty($course)) {
        echo json_encode(['success' => false, 'error' => 'All fields are required']);
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'error' => 'Invalid email format']);
        exit;
    }

    if (strlen($password) < 8) {
        echo json_encode(['success' => false, 'error' => 'Password must be at least 8 characters']);
        exit;
    }

    // Check if user already exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        echo json_encode(['success' => false, 'error' => 'User with this email already exists']);
        exit;
    }

    // Check if OTP was verified
    $stmt = $pdo->prepare("SELECT * FROM otp_verifications WHERE email = ? AND is_used = 1 ORDER BY created_at DESC LIMIT 1");
    $stmt->execute([$email]);
    $otpRecord = $stmt->fetch();

    if (!$otpRecord) {
        echo json_encode(['success' => false, 'error' => 'Please verify your email with OTP first']);
        exit;
    }

    // Generate user ID
    $userId = generateUserId($fullName);
    
    // Ensure unique user ID
    $stmt = $pdo->prepare("SELECT id FROM users WHERE user_id = ?");
    $stmt->execute([$userId]);
    while ($stmt->fetch()) {
        $userId = generateUserId($fullName);
        $stmt->execute([$userId]);
    }

    // Create user
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("INSERT INTO users (user_id, full_name, email, password, course, email_verified, created_at) VALUES (?, ?, ?, ?, ?, 1, NOW())");
    $stmt->execute([$userId, $fullName, $email, $hashedPassword, $course]);

    // Clean up used OTP
    $stmt = $pdo->prepare("DELETE FROM otp_verifications WHERE email = ?");
    $stmt->execute([$email]);

    // Send registration success email
    $emailSent = sendRegistrationSuccessEmail($email, $fullName, $userId, $password);

    echo json_encode([
        'success' => true,
        'message' => $emailSent ? 
            'Registration successful! Check your email for login credentials.' : 
            'Registration successful! Your User ID is: ' . $userId,
        'user_id' => $userId
    ]);

} catch (PDOException $e) {
    error_log("Database error in register.php: " . $e->getMessage());
    echo json_encode(['success' => false, 'error' => 'Registration failed. Please try again.']);
} catch (Exception $e) {
    error_log("General error in register.php: " . $e->getMessage());
    echo json_encode(['success' => false, 'error' => 'Registration failed. Please try again.']);
}

function sendRegistrationSuccessEmail($email, $name, $userId, $password) {
    global $smtp_host, $smtp_port, $smtp_username, $smtp_password, $from_email, $from_name;
    
    // Skip email if not configured
    if (empty($smtp_username) || $smtp_username === 'your-email@gmail.com') {
        return false;
    }
    
    try {
        require_once '../PHPMailer/PHPMailer.php';
        require_once '../PHPMailer/SMTP.php';
        require_once '../PHPMailer/Exception.php';
        
        $mail = new PHPMailer\PHPMailer\PHPMailer(true);
        
        // Server settings
        $mail->isSMTP();
        $mail->Host = $smtp_host;
        $mail->SMTPAuth = true;
        $mail->Username = $smtp_username;
        $mail->Password = $smtp_password;
        $mail->SMTPSecure = PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port = $smtp_port;
        
        // Recipients
        $mail->setFrom($from_email, $from_name);
        $mail->addAddress($email, $name);
        
        // Content
        $mail->isHTML(true);
        $mail->Subject = 'Registration Successful - New Prestige College of Pharmacy';
        $mail->Body = "
        <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>
            <div style='background: linear-gradient(135deg, #059669, #10b981); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;'>
                <h1>🎉 Registration Successful!</h1>
                <p>Welcome to New Prestige College of Pharmacy</p>
            </div>
            <div style='background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;'>
                <h2>Congratulations $name!</h2>
                <p>Your registration has been completed successfully. Here are your login credentials:</p>
                
                <div style='background: white; border: 2px solid #059669; border-radius: 10px; padding: 20px; margin: 20px 0;'>
                    <h3 style='color: #059669; margin-top: 0;'>Your Login Credentials</h3>
                    <p><strong>User ID:</strong> <span style='font-family: monospace; background: #f3f4f6; padding: 4px 8px; border-radius: 4px;'>$userId</span></p>
                    <p><strong>Password:</strong> <span style='font-family: monospace; background: #f3f4f6; padding: 4px 8px; border-radius: 4px;'>$password</span></p>
                    <p><strong>Email:</strong> $email</p>
                </div>
                
                <div style='background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 15px; margin: 20px 0;'>
                    <p style='margin: 0; color: #92400e;'><strong>Important:</strong> Please save these credentials securely and change your password after first login.</p>
                </div>
                
                <p>You can now login to your student portal and access:</p>
                <ul style='color: #374151;'>
                    <li>Course information and syllabus</li>
                    <li>Academic calendar and events</li>
                    <li>Student resources and materials</li>
                    <li>Profile management</li>
                </ul>
                
                <div style='text-align: center; margin: 30px 0;'>
                    <a href='http://localhost/pharmacy_college/login.html' style='background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;'>Login to Portal</a>
                </div>
                
                <div style='text-align: center; margin-top: 30px; color: #666; font-size: 14px;'>
                    <p>Best regards,<br>New Prestige College of Pharmacy<br>Admissions Team</p>
                    <p>📧 admissions@newprestigepharmacy.edu | 📞 (555) 123-4567</p>
                </div>
            </div>
        </div>";
        
        $mail->send();
        return true;
        
    } catch (Exception $e) {
        error_log("Registration email failed: " . $e->getMessage());
        return false;
    }
}
?>