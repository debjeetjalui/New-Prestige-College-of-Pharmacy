<?php
// Simple email test script
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = $_POST['email'] ?? '';
    $otp = '123456';
    
    if (empty($email)) {
        echo "Please enter an email address";
        exit;
    }
    
    $subject = 'Test OTP - New Prestige College of Pharmacy';
    $message = "Your test OTP is: $otp";
    $headers = "From: noreply@newprestigepharmacy.edu\r\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    
    if (mail($email, $subject, $message, $headers)) {
        echo "Email sent successfully to $email";
    } else {
        echo "Failed to send email. Check your server's mail configuration.";
    }
    exit;
}
?>

<!DOCTYPE html>
<html>
<head>
    <title>Email Test</title>
</head>
<body>
    <h2>Test Email Functionality</h2>
    <form method="POST">
        <label>Email Address:</label><br>
        <input type="email" name="email" required><br><br>
        <button type="submit">Send Test Email</button>
    </form>
    
    <h3>Email Configuration Check:</h3>
    <p>PHP mail function: <?php echo function_exists('mail') ? 'Available' : 'Not Available'; ?></p>
    <p>Sendmail path: <?php echo ini_get('sendmail_path') ?: 'Not configured'; ?></p>
    <p>SMTP server: <?php echo ini_get('SMTP') ?: 'Not configured'; ?></p>
</body>
</html>