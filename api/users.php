<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/security.php';

sendCorsHeaders();

try {
    $db = getDb();
    $admin = requireAdmin($db);
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        $rows = $db->query('SELECT * FROM users ORDER BY created_at ASC')->fetchAll();
        $users = array_map(static fn($u) => [
            'id' => $u['id'],
            'fullName' => $u['full_name'],
            'email' => $u['email'],
            'phone' => $u['phone'],
            'role' => $u['role'],
            'status' => $u['status'],
            'hashAlgorithm' => $u['hash_algorithm'] ?: 'Salted-SHA256-1000x',
            'hashPreview' => substr((string)$u['password_hash'], 0, 14) . '••••••••',
            'mustChangePassword' => (bool)$u['must_change_password'],
            'resetRequestedAt' => toIsoUtc($u['reset_requested_at'] ?? null),
            'createdAt' => toIsoUtc($u['created_at']),
        ], $rows);
        jsonOk(['users' => $users]);
    }

    if ($method === 'POST' || $method === 'PATCH' || $method === 'PUT') {
        requireCsrfToken();
        $body = readJsonBody();
        $action = strtolower(trim((string)($body['action'] ?? '')));
        $targetId = trim((string)($body['userId'] ?? ($body['id'] ?? '')));
        if ($targetId === '') {
            jsonError('Thiếu mã người dùng.', 400);
        }

        $stmt = $db->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
        $stmt->execute([$targetId]);
        $target = $stmt->fetch();
        if (!$target) {
            jsonError('Không tìm thấy tài khoản người dùng.', 404);
        }

        if ($action === 'reset_password') {
            $customTemp = trim((string)($body['tempPassword'] ?? ''));
            $tempPassword = $customTemp !== '' ? $customTemp : generateTempPassword();
            if (strlen($tempPassword) < 6) {
                jsonError('Mật khẩu cấp lại phải có ít nhất 6 ký tự.', 400);
            }

            $salt = generateSaltHex(16);
            $hash = hashPasswordSaltedSha256($tempPassword, $salt);
            $upd = $db->prepare('UPDATE users SET password_salt=?, password_hash=?, hash_algorithm=?, must_change_password=1, reset_requested_at=NULL, updated_at=? WHERE id=?');
            $upd->execute([$salt, $hash, 'Salted-SHA256-1000x', nowUtcSql(), $targetId]);

            jsonOk([
                'tempPassword' => $tempPassword,
                'userEmail' => $target['email'],
                'userName' => $target['full_name'],
            ]);
        }

        if ($action === 'toggle_status') {
            if ($admin['id'] === $targetId) {
                jsonError('Không thể tự khóa tài khoản quản trị đang đăng nhập.', 400);
            }
            if ($target['role'] === 'admin') {
                jsonError('Không thể khóa tài khoản Quản trị viên.', 403);
            }
            $nextStatus = $target['status'] === 'locked' ? 'active' : 'locked';
            $upd = $db->prepare('UPDATE users SET status = ?, updated_at = ? WHERE id = ?');
            $upd->execute([$nextStatus, nowUtcSql(), $targetId]);
            jsonOk(['status' => $nextStatus]);
        }

        jsonError('Hành động không hợp lệ.', 400);
    }

    jsonError('Phương thức không được hỗ trợ.', 405);
} catch (Throwable $e) {
    jsonError('Lỗi quản lý tài khoản: ' . $e->getMessage(), 500);
}
