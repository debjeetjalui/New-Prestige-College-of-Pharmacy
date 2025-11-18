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
$userId = trim($input['userId'] ?? '');
$password = $input['password'] ?? '';

if (empty($userId) || empty($password)) {
    http_response_code(400);
    echo json_encode(['error' => 'User ID and password are required']);
    exit;
}

try {
    // Check if user exists by user_id or email
    $stmt = $pdo->prepare("SELECT * FROM users WHERE (user_id = ? OR email = ?) AND is_active = 1");
    $stmt->execute([$userId, $userId]);
    $user = $stmt->fetch();

    if ($user && verifyPassword($password, $user['password'])) {
        // Login successful
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_data'] = [
            'user_id' => $user['user_id'],
            'full_name' => $user['full_name'],
            'email' => $user['email'],
            'course' => $user['course']
        ];

        echo json_encode([
            'success' => true,
            'message' => 'Login successful',
            'user' => $_SESSION['user_data']
        ]);
    } else {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid credentials']);
    }
} catch (PDOException $e) {
    error_log("Database error in login.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Login failed']);
}
?>