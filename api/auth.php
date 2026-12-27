<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/security.php';
require_once __DIR__ . '/helpers/product_mapper.php';

sendCorsHeaders();

try {
    $db = getDb();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    startAppSession();
    $cartToken = getOrCreateCartToken();

    if ($method === 'GET') {
        $user = getAuthenticatedUser($db);
        jsonOk([
            'user' => $user ? sanitizeUserForClient($user) : null,
            'csrfToken' => getOrCreateCsrfToken(),
        ]);
    }

    if ($method !== 'POST') {
        jsonError('Phương thức không được hỗ trợ.', 405);
    }

    requireCsrfToken();

    $body = readJsonBody();
    $action = strtolower(trim((string)($body['action'] ?? ($_GET['action'] ?? ''))));

    if ($action === 'login') {
        $identifier = strtolower(trim((string)($body['email'] ?? $body['identifier'] ?? '')));
        $password = (string)($body['password'] ?? '');

        if ($identifier === '' || $password === '') {
            jsonError('Vui lòng nhập đầy đủ email và mật khẩu.', 400);
        }

        checkRateLimit($db, 'login', $identifier);

        if ($identifier === 'admin') {
            $stmt = $db->prepare("SELECT * FROM users WHERE LOWER(email) = 'admin' OR role = 'admin' ORDER BY created_at ASC LIMIT 1");
            $stmt->execute();
        } else {
            $stmt = $db->prepare('SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1');
            $stmt->execute([$identifier]);
        }
        $user = $stmt->fetch();

        if (!$user || !verifyPasswordSaltedSha256($password, $user['password_salt'], $user['password_hash'])) {
            $attempt = recordFailedAttempt($db, 'login', $identifier);
            if ($attempt['lockedMinutes'] > 0) {
                jsonError(
                    'Đăng nhập sai quá ' . $attempt['maxAttempts'] . ' lần. Tài khoản tạm khóa trong ' . $attempt['lockedMinutes'] . ' phút.',
                    429,
                    ['remainingAttempts' => 0]
                );
            }
            jsonError(
                'Email hoặc mật khẩu không chính xác. (Còn ' . $attempt['remaining'] . ' lần thử)',
                401,
                ['remainingAttempts' => $attempt['remaining']]
            );
        }
        if ($user['status'] === 'locked') {
            jsonError('Tài khoản này đã bị tạm khóa. Vui lòng liên hệ Quản trị viên.', 403);
        }

        clearFailedAttempts($db, 'login', $identifier);
        session_regenerate_id(true);
        $_SESSION['user_id'] = $user['id'];
        $csrfToken = getOrCreateCsrfToken();
        mergeGuestCartToUser($db, $cartToken, $user['id']);
        claimGuestSessionOrdersToUser($db, $user['id']);
        $cart = computeCartDetailed($db, $cartToken, $user['id']);

        jsonOk([
            'user' => sanitizeUserForClient($user),
            'csrfToken' => $csrfToken,
            'cart' => $cart['raw'],
            'cartDetailed' => $cart['detailed'],
            'cartCount' => $cart['count'],
        ]);
    }

    if ($action === 'register') {
        $fullName = trim((string)($body['fullName'] ?? ''));
        $email = strtolower(trim((string)($body['email'] ?? '')));
        $phone = trim((string)($body['phone'] ?? ''));
        $password = (string)($body['password'] ?? '');

        if (mb_strlen($fullName) < 2) {
            jsonError('Họ và tên phải có ít nhất 2 ký tự.', 400);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonError('Địa chỉ email không hợp lệ.', 400);
        }
        if (!preg_match('/^[0-9]{10,11}$/', $phone)) {
            jsonError('Số điện thoại phải gồm 10 hoặc 11 chữ số.', 400);
        }
        if (strlen($password) < 6) {
            jsonError('Mật khẩu phải có ít nhất 6 ký tự.', 400);
        }

        $chk = $db->prepare('SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1');
        $chk->execute([$email]);
        if ($chk->fetch()) {
            jsonError('Email này đã được đăng ký tài khoản.', 409);
        }

        $salt = generateSaltHex(16);
        $hash = hashPasswordSaltedSha256($password, $salt);
        $id = 'USR-' . strtoupper(base_convert((string)(time() . random_int(10, 99)), 10, 36));
        $now = nowUtcSql();

        $ins = $db->prepare('INSERT INTO users (id, full_name, email, phone, role, status, hash_algorithm, password_salt, password_hash, must_change_password, reset_requested_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NULL, ?, ?)');
        $ins->execute([$id, $fullName, $email, $phone, 'user', 'active', 'Salted-SHA256-1000x', $salt, $hash, $now, $now]);

        session_regenerate_id(true);
        $_SESSION['user_id'] = $id;
        $csrfToken = getOrCreateCsrfToken();
        mergeGuestCartToUser($db, $cartToken, $id);
        claimGuestSessionOrdersToUser($db, $id);
        $cart = computeCartDetailed($db, $cartToken, $id);

        $stmt = $db->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $created = $stmt->fetch();
        jsonOk([
            'user' => sanitizeUserForClient($created),
            'csrfToken' => $csrfToken,
            'cart' => $cart['raw'],
            'cartDetailed' => $cart['detailed'],
            'cartCount' => $cart['count'],
        ], 201);
    }

    if ($action === 'logout') {
        unset($_SESSION['user_id'], $_SESSION['guest_order_ids']);
        session_regenerate_id(true);
        rotateCartToken();
        jsonOk([
            'csrfToken' => getOrCreateCsrfToken(),
            'cart' => [],
            'cartDetailed' => [],
            'cartCount' => 0,
        ]);
    }

    if ($action === 'change_password') {
        $user = requireAuthUser($db);
        $currentPassword = (string)($body['currentPassword'] ?? '');
        $newPassword = (string)($body['newPassword'] ?? '');

        if (strlen($newPassword) < 6) {
            jsonError('Mật khẩu mới phải có ít nhất 6 ký tự.', 400);
        }
        if (!verifyPasswordSaltedSha256($currentPassword, $user['password_salt'], $user['password_hash'])) {
            jsonError('Mật khẩu hiện tại không đúng.', 400);
        }

        $newSalt = generateSaltHex(16);
        $newHash = hashPasswordSaltedSha256($newPassword, $newSalt);
        $upd = $db->prepare('UPDATE users SET password_salt=?, password_hash=?, hash_algorithm=?, must_change_password=0, reset_requested_at=NULL, updated_at=? WHERE id=?');
        $upd->execute([$newSalt, $newHash, 'Salted-SHA256-1000x', nowUtcSql(), $user['id']]);

        $stmt = $db->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
        $stmt->execute([$user['id']]);
        jsonOk(['user' => sanitizeUserForClient($stmt->fetch())]);
    }

    if ($action === 'forgot_password') {
        $email = strtolower(trim((string)($body['email'] ?? '')));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonError('Vui lòng nhập email hợp lệ.', 400);
        }

        checkRateLimit($db, 'forgot_password_ip', 'global');
        checkRateLimit($db, 'forgot_password', $email);
        recordFailedAttempt($db, 'forgot_password_ip', 'global');
        recordFailedAttempt($db, 'forgot_password', $email);

        $now = nowUtcSql();
        $stmt = $db->prepare("SELECT id FROM users WHERE LOWER(email) = ? AND role <> 'admin' LIMIT 1");
        $stmt->execute([$email]);
        $target = $stmt->fetch();

        if ($target) {
            $upd = $db->prepare('UPDATE users SET reset_requested_at = ?, updated_at = ? WHERE id = ?');
            $upd->execute([$now, $now, $target['id']]);
        }

        jsonOk([
            'message' => 'Yêu cầu cấp lại mật khẩu đã được gửi tới Quản trị viên. Vì mật khẩu được mã hóa một chiều, Admin sẽ cấp lại cho bạn một mật khẩu tạm thời mới.',
        ]);
    }

    jsonError('Hành động không hợp lệ.', 400);
} catch (Throwable $e) {
    jsonError('Lỗi xác thực: ' . $e->getMessage(), 500);
}
