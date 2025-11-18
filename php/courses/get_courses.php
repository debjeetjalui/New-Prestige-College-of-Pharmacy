<?php
require_once '../config.php';

header('Content-Type: application/json');

try {
    $stmt = $pdo->prepare("SELECT * FROM courses WHERE is_active = 1 ORDER BY course_code");
    $stmt->execute();
    $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Decode JSON fields
    foreach ($courses as &$course) {
        $course['specializations'] = json_decode($course['specializations'], true);
        $course['syllabus'] = json_decode($course['syllabus'], true);
    }

    echo json_encode([
        'success' => true,
        'courses' => $courses
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch courses']);
}
?>