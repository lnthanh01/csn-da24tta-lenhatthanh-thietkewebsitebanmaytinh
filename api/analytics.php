<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/security.php';
require_once __DIR__ . '/helpers/product_mapper.php';

sendCorsHeaders();

try {
    $db = getDb();
    requireAdmin($db);

    $targetYear = isset($_GET['year']) ? (int)$_GET['year'] : (int)gmdate('Y');
    if ($targetYear < 2000 || $targetYear > 2100) {
        $targetYear = (int)gmdate('Y');
    }

    $analytics = computeAdminAnalytics($db, $targetYear);
    jsonOk(['analytics' => $analytics]);
} catch (Throwable $e) {
    jsonError('Lỗi thống kê doanh thu: ' . $e->getMessage(), 500);
}
