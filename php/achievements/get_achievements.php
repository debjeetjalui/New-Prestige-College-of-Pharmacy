<?php
require_once '../config.php';

header('Content-Type: application/json');

$category = $_GET['category'] ?? 'all';

try {
    if ($category === 'all') {
        $stmt = $pdo->prepare("SELECT * FROM achievements ORDER BY achievement_date DESC");
        $stmt->execute();
    } else {
        $stmt = $pdo->prepare("SELECT * FROM achievements WHERE category = ? ORDER BY achievement_date DESC");
        $stmt->execute([$category]);
    }
    
    $achievements = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'achievements' => $achievements
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch achievements']);
}
?>