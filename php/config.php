<?php
// Disable error display to prevent HTML output in JSON responses
ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);

// Database configuration for XAMPP
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "pharmacy_college";

// Email configuration - UPDATE THESE WITH YOUR GMAIL CREDENTIALS
$smtp_host = 'smtp.gmail.com';
$smtp_port = 587;
$smtp_username = 'debjeetjalui897@gmail.com'; // Change this to your Gmail
$smtp_password = 'uelh xtow wqmd njgg'; // Change this to your Gmail App Password
$from_email = 'debjeetjalui897@gmail.com';
$from_name = 'New Prestige College of Pharmacy';

// Create connection
try {
    $pdo = new PDO("mysql:host=$servername;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}

// Start session
if (session_status() == PHP_SESSION_NONE) {
    session_start();
}

// Helper functions
function generateUserId($fullName) {
    $namePart = strtolower(preg_replace('/\s+/', '', substr($fullName, 0, 6)));
    $numberPart = rand(1000, 9999);
    return $namePart . $numberPart;
}

function generateOTP() {
    return sprintf("%06d", rand(100000, 999999));
}

function sendOTPEmail($email, $otp, $name) {
    global $smtp_host, $smtp_port, $smtp_username, $smtp_password, $from_email, $from_name;
    
    // Use PHPMailer for sending emails
    require_once __DIR__ . '/PHPMailer/PHPMailer.php';
    require_once __DIR__ . '/PHPMailer/SMTP.php';
    require_once __DIR__ . '/PHPMailer/Exception.php';
    
    $mail = new PHPMailer\PHPMailer\PHPMailer(true);
    
    try {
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
        return true;
    } catch (Exception $e) {
        error_log("Email sending failed: " . $mail->ErrorInfo);
        return false;
    }
}

function validatePassword($password) {
    return strlen($password) >= 8;
}

function hashPassword($password) {
    return password_hash($password, PASSWORD_DEFAULT);
}

function verifyPassword($password, $hash) {
    return password_verify($password, $hash);
}

// CORS headers for API requests
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}
?>