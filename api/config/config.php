<?php
declare(strict_types=1);

require_once __DIR__ . '/env.php';
loadProjectEnv();

return [
    'db' => [
        'host' => envStr('TZONE_DB_HOST', '127.0.0.1'),
        'port' => envStr('TZONE_DB_PORT', '3306'),
        'name' => envStr('TZONE_DB_NAME', 'tzone_db'),
        'user' => envStr('TZONE_DB_USER', 'root'),
        'pass' => envStr('TZONE_DB_PASS', ''),
        'charset' => 'utf8mb4',
    ],
    'security' => [
        'login_max_attempts' => max(3, envInt('TZONE_LOGIN_MAX_ATTEMPTS', 5)),
        'login_lockout_minutes' => max(1, envInt('TZONE_LOGIN_LOCKOUT_MINUTES', 15)),
    ],
    'upload_dir' => __DIR__ . '/../../assets/uploads',
    'upload_public_prefix' => 'assets/uploads/',
];
