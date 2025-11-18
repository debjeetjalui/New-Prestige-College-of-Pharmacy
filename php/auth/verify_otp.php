<?php
// Disable error display and enable error logging
ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);

require_once '../config.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$email = trim($input['email'] ?? '');
$otp = trim($input['otp'] ?? '');

if (empty($email) || empty($otp)) {
    http_response_code(400);
    echo json_encode(['error' => 'Email and OTP are required']);
    exit;
}

try {
    // Verify OTP
    $stmt = $pdo->prepare("SELECT * FROM otp_verifications WHERE email = ? AND otp = ? AND is_used = 0");
    $stmt->execute([$email, $otp]);
    $otpRecord = $stmt->fetch();

    if ($otpRecord) {
        // Mark OTP as used
        $stmt = $pdo->prepare("UPDATE otp_verifications SET is_used = 1 WHERE id = ?");
        $stmt->execute([$otpRecord['id']]);
        
        echo json_encode([
            'success' => true,
            'message' => 'OTP verified successfully'
        ]);
    } else {
        // Check if OTP exists but is expired or used
        $stmt = $pdo->prepare("SELECT * FROM otp_verifications WHERE email = ? AND otp = ?");
        $stmt->execute([$email, $otp]);
        $expiredOtp = $stmt->fetch();

        if ($expiredOtp) {
            http_response_code(400);
            echo json_encode(['error' => 'OTP has expired or already been used']);
        } else {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid OTP']);
        }
    }

} catch (PDOException $e) {
    error_log("Database error in verify_otp.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Verification failed']);
}
?>