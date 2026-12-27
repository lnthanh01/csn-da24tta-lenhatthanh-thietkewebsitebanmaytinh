<?php
declare(strict_types=1);

function getAppConfig(): array
{
    static $config = null;
    if ($config === null) {
        $config = require __DIR__ . '/config.php';
    }
    return $config;
}

function getDb(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $cfg = getAppConfig()['db'];
    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=%s',
        $cfg['host'],
        $cfg['port'],
        $cfg['name'],
        $cfg['charset']
    );

    $pdo = new PDO($dsn, $cfg['user'], $cfg['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $pdo->exec("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
    ensureSecuritySchema($pdo);
    return $pdo;
}

function ensureSecuritySchema(PDO $db): void
{
    static $checked = false;
    if ($checked) {
        return;
    }
    $checked = true;

    try {
        $col = $db->query("SHOW COLUMNS FROM `orders` LIKE 'access_token'")->fetch();
        if (!$col) {
            $db->exec("ALTER TABLE `orders` ADD COLUMN `access_token` VARCHAR(64) NULL AFTER `user_id`, ADD INDEX `idx_orders_token` (`access_token`)");
        }
        $db->exec("CREATE TABLE IF NOT EXISTS `auth_attempts` (
            `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
            `action_key` VARCHAR(40) NOT NULL DEFAULT 'login',
            `ip_address` VARCHAR(64) NOT NULL,
            `identifier` VARCHAR(150) NOT NULL DEFAULT '',
            `failed_count` INT NOT NULL DEFAULT 0,
            `locked_until` DATETIME NULL,
            `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY `uq_auth_attempt` (`action_key`, `ip_address`, `identifier`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    } catch (Throwable $e) {
        // Bỏ qua nếu bảng orders chưa được import (health.php sẽ báo lỗi rõ ràng)
    }
}

function toIsoUtc(?string $mysqlDatetime): ?string
{
    if (!$mysqlDatetime) {
        return null;
    }
    try {
        $dt = new DateTimeImmutable($mysqlDatetime, new DateTimeZone('UTC'));
        return $dt->format('Y-m-d\TH:i:s.000\Z');
    } catch (Throwable $e) {
        return $mysqlDatetime;
    }
}

function nowUtcSql(): string
{
    return gmdate('Y-m-d H:i:s');
}

function isoToMysqlSql(?string $iso): ?string
{
    if (!$iso) {
        return null;
    }
    try {
        $dt = new DateTimeImmutable($iso);
        return $dt->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s');
    } catch (Throwable $e) {
        return null;
    }
}
