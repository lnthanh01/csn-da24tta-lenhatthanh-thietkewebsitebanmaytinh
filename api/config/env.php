<?php
declare(strict_types=1);

/**
 * Trình nạp tệp .env tối giản cho PHP thuần (không cần Composer).
 * Ưu tiên biến môi trường hệ thống có sẵn nếu đã được thiết lập.
 */
function loadProjectEnv(?string $envPath = null): void
{
    static $loaded = false;
    if ($loaded) {
        return;
    }
    $loaded = true;

    $file = $envPath ?? (__DIR__ . '/../../.env');
    if (!is_file($file) || !is_readable($file)) {
        return;
    }

    $lines = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($lines)) {
        return;
    }

    foreach ($lines as $rawLine) {
        $line = trim($rawLine);
        if ($line === '' || $line[0] === '#') {
            continue;
        }
        $eqPos = strpos($line, '=');
        if ($eqPos === false) {
            continue;
        }
        $key = trim(substr($line, 0, $eqPos));
        $val = trim(substr($line, $eqPos + 1));
        if ($key === '') {
            continue;
        }
        $len = strlen($val);
        if ($len >= 2 && (($val[0] === '"' && $val[$len - 1] === '"') || ($val[0] === "'" && $val[$len - 1] === "'"))) {
            $val = substr($val, 1, -1);
        }

        if (getenv($key) === false) {
            putenv($key . '=' . $val);
            $_ENV[$key] = $val;
            $_SERVER[$key] = $val;
        }
    }
}

function envStr(string $key, string $default = ''): string
{
    loadProjectEnv();
    $val = getenv($key);
    return $val !== false ? (string)$val : $default;
}

function envInt(string $key, int $default): int
{
    $raw = envStr($key, '');
    return is_numeric($raw) ? (int)$raw : $default;
}

function envBool(string $key, bool $default = false): bool
{
    $raw = strtolower(trim(envStr($key, '')));
    if ($raw === '') {
        return $default;
    }
    return in_array($raw, ['1', 'true', 'yes', 'on'], true);
}
