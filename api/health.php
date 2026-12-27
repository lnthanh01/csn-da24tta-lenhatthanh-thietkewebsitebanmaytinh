<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/config/database.php';

sendCorsHeaders();

try {
    $db = getDb();
    $productCount = (int)$db->query('SELECT COUNT(*) FROM products')->fetchColumn();
    $orderCount = (int)$db->query('SELECT COUNT(*) FROM orders')->fetchColumn();
    $userCount = (int)$db->query('SELECT COUNT(*) FROM users')->fetchColumn();

    jsonOk([
        'engine' => 'PHP + MySQL (PDO)',
        'database' => getAppConfig()['db']['name'],
        'counts' => [
            'products' => $productCount,
            'orders' => $orderCount,
            'users' => $userCount,
        ],
        'serverTime' => gmdate('Y-m-d\TH:i:s\Z'),
    ]);
} catch (Throwable $e) {
    jsonError('Không thể kết nối CSDL MySQL. Hãy kiểm tra XAMPP/MySQL và import file database/mysql_tzone.sql.', 500, [
        'detail' => $e->getMessage(),
    ]);
}
