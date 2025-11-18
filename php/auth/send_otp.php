<?php
// Disable error display and enable error logging
ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);

require_once '../config.php';

// Set error reporting for debugging (remove in production)
error_reporting(E_ALL);
ini_set('display_errors', 0); // Don't display errors in output
ini_set('log_errors', 1);

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$email = trim($input['email'] ?? '');
$name = trim($input['name'] ?? '');

if (empty($email) || empty($name)) {
    http_response_code(400);
    echo json_encode(['error' => 'Email and name are required']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid email format']);
    exit;
}

try {
    // Check if user already exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(['error' => 'User with this email already exists']);
        exit;
    }

    // Generate OTP
    $otp = generateOTP();
    $expiresAt = date('Y-m-d H:i:s', strtotime('+5 minutes'));

    // Delete any existing OTP for this email
    $stmt = $pdo->prepare("DELETE FROM otp_verifications WHERE email = ?");
    $stmt->execute([$email]);

    // Store new OTP
    $stmt = $pdo->prepare("INSERT INTO otp_verifications (email, otp, expires_at) VALUES (?, ?, ?)");
    $stmt->execute([$email, $otp, $expiresAt]);

    // Try to send email using PHPMailer
    $emailSent = false;
    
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
        $mail->Subject = 'OTP Verification - New Prestige College of Pharmacy';
        $mail->Body = "
        <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>
            <div style='background: linear-gradient(135deg, #1e40af, #059669); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;'>
                <h1>New Prestige College of Pharmacy</h1>
                <p>Email Verification</p>
            </div>
            <div style='background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;'>
                <h2>Hello $name,</h2>
                <p>Thank you for registering with New Prestige College of Pharmacy. To complete your registration, please use the following OTP:</p>
                
                <div style='background: white; border: 2px solid #1e40af; border-radius: 10px; padding: 20px; text-align: center; margin: 20px 0;'>
                    <p>Your verification code is:</p>
                    <div style='font-size: 32px; font-weight: bold; color: #1e40af; letter-spacing: 5px;'>$otp</div>
                    <p><strong>This OTP will expire in 5 minutes</strong></p>
                </div>
                
                <p>If you didn't request this verification, please ignore this email.</p>
                
                <div style='text-align: center; margin-top: 20px; color: #666; font-size: 14px;'>
                    <p>Best regards,<br>New Prestige College of Pharmacy<br>Admissions Team</p>
                    <p>📧 admissions@newprestigepharmacy.edu | 📞 (555) 123-4567</p>
                </div>
            </div>
        </div>";
        
        $mail->send();
        $emailSent = true;
        
    } catch (Exception $e) {
        error_log("Email sending failed: " . $e->getMessage());
        $emailSent = false;
    }

    // Return response
    if ($emailSent) {
        echo json_encode([
            'success' => true,
            'message' => 'OTP sent successfully to your email'
        ]);
    } else {
        // For development - show OTP in response when email fails
        echo json_encode([
            'success' => true,
            'message' => 'OTP generated (email service unavailable)',
            'debug_otp' => $otp, // Remove this in production
            'email_error' => 'Please check your SMTP configuration'
        ]);
    }

} catch (PDOException $e) {
    error_log("Database error in send_otp.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Failed to send OTP']);
} catch (Exception $e) {
    error_log("General error in send_otp.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Failed to send OTP']);
}
?>