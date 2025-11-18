<?php
require_once '../config.php';

header('Content-Type: application/json');

$category = $_GET['category'] ?? 'all';

try {
    if ($category === 'all') {
        $stmt = $pdo->prepare("SELECT * FROM blog_posts WHERE is_published = 1 ORDER BY created_at DESC");
        $stmt->execute();
    } else {
        $stmt = $pdo->prepare("SELECT * FROM blog_posts WHERE category = ? AND is_published = 1 ORDER BY created_at DESC");
        $stmt->execute([$category]);
    }
    
    $posts = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'posts' => $posts
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch blog posts']);
}
?>