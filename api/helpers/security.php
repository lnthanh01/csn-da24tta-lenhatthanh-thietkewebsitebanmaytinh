<?php
declare(strict_types=1);

function generateSaltHex(int $bytes = 16): string
{
    return bin2hex(random_bytes($bytes));
}

function hashPasswordSaltedSha256(string $password, string $salt): string
{
    $digest = hash('sha256', $salt . ':' . $password);
    for ($i = 0; $i < 1000; $i++) {
        $digest = hash('sha256', $digest . ':' . $salt . ':' . $i);
    }
    return $digest;
}

function verifyPasswordSaltedSha256(string $password, string $salt, string $expectedHash): bool
{
    if ($salt === '' || $expectedHash === '') {
        return false;
    }
    $computed = hashPasswordSaltedSha256($password, $salt);
    return hash_equals($expectedHash, $computed);
}

function generateTempPassword(): string
{
    $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    $maxIdx = strlen($chars) - 1;
    $body = '';
    for ($i = 0; $i < 7; $i++) {
        $body .= $chars[random_int(0, $maxIdx)];
    }
    return 'TZ#' . $body;
}

function sanitizeUserForClient(array $user): array
{
    return [
        'id' => $user['id'],
        'fullName' => $user['full_name'],
        'email' => $user['email'],
        'phone' => $user['phone'],
        'role' => $user['role'],
        'status' => $user['status'],
        'mustChangePassword' => (bool)$user['must_change_password'],
        'createdAt' => toIsoUtc($user['created_at'] ?? null),
    ];
}

function getAuthenticatedUser(PDO $db): ?array
{
    startAppSession();
    $userId = $_SESSION['user_id'] ?? null;
    if (!is_string($userId) || $userId === '') {
        return null;
    }

    $stmt = $db->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
    $stmt->execute([$userId]);
    $user = $stmt->fetch();
    if (!$user || $user['status'] === 'locked') {
        unset($_SESSION['user_id']);
        return null;
    }
    return $user;
}

function requireAuthUser(PDO $db): array
{
    $user = getAuthenticatedUser($db);
    if (!$user) {
        jsonError('Bạn cần đăng nhập để thực hiện thao tác này.', 401);
    }
    return $user;
}

function requireAdmin(PDO $db): array
{
    $user = getAuthenticatedUser($db);
    if (!$user) {
        jsonError('Vui lòng đăng nhập bằng tài khoản Quản trị viên.', 401);
    }
    if ($user['role'] !== 'admin') {
        jsonError('Chỉ Quản trị viên mới có quyền thực hiện thao tác này.', 403);
    }
    return $user;
}

function getOrCreateCsrfToken(): string
{
    startAppSession();
    $token = $_SESSION['csrf_token'] ?? '';
    if (!is_string($token) || !preg_match('/^[a-f0-9]{64}$/', $token)) {
        $token = bin2hex(random_bytes(32));
        $_SESSION['csrf_token'] = $token;
    }
    return $token;
}

function getRequestHeaderCaseInsensitive(string $headerName): string
{
    $serverKey = 'HTTP_' . strtoupper(str_replace('-', '_', $headerName));
    if (isset($_SERVER[$serverKey]) && is_string($_SERVER[$serverKey])) {
        return trim($_SERVER[$serverKey]);
    }
    if (function_exists('getallheaders')) {
        foreach (getallheaders() as $k => $v) {
            if (strcasecmp((string)$k, $headerName) === 0) {
                return trim((string)$v);
            }
        }
    }
    return '';
}

function requireCsrfToken(): void
{
    $expected = getOrCreateCsrfToken();
    $provided = getRequestHeaderCaseInsensitive('X-CSRF-Token');
    if ($provided === '' || !hash_equals($expected, $provided)) {
        jsonError('Phiên bảo mật (CSRF token) không hợp lệ hoặc đã hết hạn. Vui lòng tải lại trang.', 403, [
            'csrfRequired' => true,
            'csrfToken' => $expected,
        ]);
    }
}

function checkRateLimit(PDO $db, string $actionKey, string $identifier): void
{
    $ip = getClientIp();
    $cleanId = strtolower(trim($identifier));
    $stmt = $db->prepare('SELECT failed_count, locked_until FROM auth_attempts WHERE action_key = ? AND ip_address = ? AND identifier = ? LIMIT 1');
    $stmt->execute([$actionKey, $ip, $cleanId]);
    $row = $stmt->fetch();
    if (!$row || empty($row['locked_until'])) {
        return;
    }

    $lockedUntilTs = strtotime((string)$row['locked_until'] . ' UTC');
    $nowTs = time();
    if ($lockedUntilTs !== false && $lockedUntilTs > $nowTs) {
        $remainSec = $lockedUntilTs - $nowTs;
        $remainMin = max(1, (int)ceil($remainSec / 60));
        jsonError(
            'Bạn đã thực hiện sai quá nhiều lần. Vui lòng thử lại sau ' . $remainMin . ' phút.',
            429,
            ['retryAfterSeconds' => $remainSec]
        );
    }
}

function recordFailedAttempt(PDO $db, string $actionKey, string $identifier): array
{
    $cfg = getAppConfig()['security'] ?? [];
    $maxAttempts = (int)($cfg['login_max_attempts'] ?? 5);
    $lockMinutes = (int)($cfg['login_lockout_minutes'] ?? 15);
    $ip = getClientIp();
    $cleanId = strtolower(trim($identifier));
    $now = nowUtcSql();

    $stmt = $db->prepare('SELECT id, failed_count, locked_until FROM auth_attempts WHERE action_key = ? AND ip_address = ? AND identifier = ? LIMIT 1');
    $stmt->execute([$actionKey, $ip, $cleanId]);
    $row = $stmt->fetch();

    $count = 1;
    if ($row) {
        $prevLocked = !empty($row['locked_until']) ? strtotime((string)$row['locked_until'] . ' UTC') : false;
        $count = ($prevLocked !== false && $prevLocked <= time()) ? 1 : ((int)$row['failed_count'] + 1);
    }

    $lockedUntil = $count >= $maxAttempts
        ? gmdate('Y-m-d H:i:s', time() + $lockMinutes * 60)
        : null;

    if ($row) {
        $upd = $db->prepare('UPDATE auth_attempts SET failed_count = ?, locked_until = ?, updated_at = ? WHERE id = ?');
        $upd->execute([$count, $lockedUntil, $now, $row['id']]);
    } else {
        $ins = $db->prepare('INSERT INTO auth_attempts (action_key, ip_address, identifier, failed_count, locked_until, updated_at) VALUES (?, ?, ?, ?, ?, ?)');
        $ins->execute([$actionKey, $ip, $cleanId, $count, $lockedUntil, $now]);
    }

    return [
        'failedCount' => $count,
        'maxAttempts' => $maxAttempts,
        'remaining' => max(0, $maxAttempts - $count),
        'lockedMinutes' => $lockedUntil !== null ? $lockMinutes : 0,
    ];
}

function clearFailedAttempts(PDO $db, string $actionKey, string $identifier): void
{
    $ip = getClientIp();
    $cleanId = strtolower(trim($identifier));
    $del = $db->prepare('DELETE FROM auth_attempts WHERE action_key = ? AND ip_address = ? AND identifier = ?');
    $del->execute([$actionKey, $ip, $cleanId]);
}

function canAccessOrder(array $orderRow, ?array $user, ?string $providedToken = null): bool
{
    if ($user && ($user['role'] ?? '') === 'admin') {
        return true;
    }
    $orderUserId = $orderRow['user_id'] ?? ($orderRow['userId'] ?? null);
    if ($user && !empty($orderUserId) && (string)$orderUserId === (string)$user['id']) {
        return true;
    }
    $expectedToken = (string)($orderRow['access_token'] ?? ($orderRow['accessToken'] ?? ''));
    if ($expectedToken !== '' && is_string($providedToken) && $providedToken !== '' && hash_equals($expectedToken, trim($providedToken))) {
        return true;
    }
    return false;
}

function saveBase64ImageIfNeeded(string $value): string
{
    $trimmed = trim($value);
    if ($trimmed === '') {
        return '';
    }
    if (preg_match('#^(javascript|vbscript):#i', $trimmed)) {
        throw new InvalidArgumentException('Đường dẫn ảnh không hợp lệ.');
    }
    if (stripos($trimmed, 'data:') !== 0) {
        return $trimmed;
    }
    if (!preg_match('#^data:image/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=\s]+)$#i', $trimmed, $m)) {
        throw new InvalidArgumentException('Định dạng ảnh tải lên không hợp lệ (chỉ hỗ trợ PNG, JPG, WEBP, GIF).');
    }

    $raw = base64_decode(preg_replace('/\s+/', '', $m[2]), true);
    if ($raw === false || $raw === '' || strlen($raw) > 3 * 1024 * 1024) {
        throw new InvalidArgumentException('Dữ liệu ảnh không hợp lệ hoặc vượt quá giới hạn 3MB.');
    }

    $info = @getimagesizefromstring($raw);
    if ($info === false || empty($info['mime'])) {
        throw new InvalidArgumentException('Tệp tải lên không phải ảnh hợp lệ.');
    }

    $extMap = [
        'image/png' => 'png',
        'image/jpeg' => 'jpg',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
    ];
    $mime = strtolower((string)$info['mime']);
    if (!isset($extMap[$mime])) {
        throw new InvalidArgumentException('Định dạng ảnh không được hỗ trợ.');
    }

    $cfg = getAppConfig();
    $uploadDir = $cfg['upload_dir'];
    if (!is_dir($uploadDir) && !@mkdir($uploadDir, 0755, true)) {
        throw new InvalidArgumentException('Không tạo được thư mục lưu ảnh tải lên.');
    }

    $filename = 'tz_' . date('Ymd_His') . '_' . bin2hex(random_bytes(5)) . '.' . $extMap[$mime];
    $dest = rtrim($uploadDir, '/\\') . DIRECTORY_SEPARATOR . $filename;
    if (@file_put_contents($dest, $raw) === false) {
        throw new InvalidArgumentException('Không thể ghi tệp ảnh tải lên ổ đĩa.');
    }
    return $cfg['upload_public_prefix'] . $filename;
}
