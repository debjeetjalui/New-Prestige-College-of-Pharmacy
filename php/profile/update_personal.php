<?php
require_once '../config.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// Check if user is logged in (implement proper session checking)
session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Not authenticated']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$userId = $_SESSION['user_id'];
$phone = trim($input['phone'] ?? '');
$dateOfBirth = trim($input['dateOfBirth'] ?? '');
$gender = trim($input['gender'] ?? '');
$address = trim($input['address'] ?? '');

try {
    // Update user profile
    $stmt = $pdo->prepare("UPDATE users SET phone = ?, date_of_birth = ?, gender = ?, address = ?, updated_at = NOW() WHERE id = ?");
    $stmt->execute([$phone, $dateOfBirth ?: null, $gender ?: null, $address, $userId]);

    echo json_encode([
        'success' => true,
        'message' => 'Profile updated successfully',
        'phone' => $phone,
        'date_of_birth' => $dateOfBirth,
        'gender' => $gender,
        'address' => $address
    ]);

} catch (PDOException $e) {
    error_log("Database error in update_personal.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Failed to update profile']);
}
?>