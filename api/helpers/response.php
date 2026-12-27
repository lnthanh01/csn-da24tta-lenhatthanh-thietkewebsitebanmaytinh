<?php
declare(strict_types=1);

function sendCorsHeaders(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#i', $origin)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Credentials: true');
        header('Vary: Origin');
    }
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token, X-Requested-With');
    header('Content-Type: application/json; charset=utf-8');

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function jsonResponse(array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function jsonOk(array $data = [], int $status = 200): void
{
    jsonResponse(array_merge(['ok' => true], $data), $status);
}

function jsonError(string $message, int $status = 400, array $extra = []): void
{
    jsonResponse(array_merge(['ok' => false, 'error' => $message], $extra), $status);
}

function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return $_POST ?: [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        return [];
    }
    return $decoded;
}

function startAppSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    if (PHP_VERSION_ID >= 70300) {
        session_set_cookie_params([
            'lifetime' => 86400 * 7,
            'path' => '/',
            'httponly' => true,
            'secure' => $isHttps,
            'samesite' => 'Lax',
        ]);
    } else {
        session_set_cookie_params(86400 * 7, '/; samesite=Lax', '', $isHttps, true);
    }
    session_name('TZONE_SESSID');
    session_start();
}

function setCartTokenCookie(string $token): void
{
    $cookieName = 'tz_cart_token';
    $_SESSION['cart_token'] = $token;
    if (($_COOKIE[$cookieName] ?? '') !== $token) {
        $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
        if (PHP_VERSION_ID >= 70300) {
            setcookie($cookieName, $token, [
                'expires' => time() + 86400 * 30,
                'path' => '/',
                'httponly' => true,
                'secure' => $isHttps,
                'samesite' => 'Lax',
            ]);
        } else {
            setcookie($cookieName, $token, time() + 86400 * 30, '/', '', $isHttps, true);
        }
    }
    $_COOKIE[$cookieName] = $token;
}

function getOrCreateCartToken(): string
{
    startAppSession();
    $cookieName = 'tz_cart_token';
    $token = $_COOKIE[$cookieName] ?? ($_SESSION['cart_token'] ?? '');
    if (!is_string($token) || !preg_match('/^[a-f0-9]{32}$/', $token)) {
        $token = bin2hex(random_bytes(16));
    }
    setCartTokenCookie($token);
    return $token;
}

function rotateCartToken(): string
{
    startAppSession();
    $token = bin2hex(random_bytes(16));
    unset($_COOKIE['tz_cart_token']);
    setCartTokenCookie($token);
    return $token;
}

function getClientIp(): string
{
    $remote = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
    return is_string($remote) && $remote !== '' ? substr($remote, 0, 64) : '127.0.0.1';
}
