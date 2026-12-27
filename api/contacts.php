<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/security.php';

sendCorsHeaders();

try {
    $db = getDb();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        requireAdmin($db);
        $rows = $db->query('SELECT * FROM contacts ORDER BY created_at DESC')->fetchAll();
        $contacts = array_map(static fn($c) => [
            'id' => $c['id'],
            'name' => $c['name'],
            'email' => $c['email'],
            'phone' => $c['phone'],
            'topic' => $c['topic'],
            'topicLabel' => $c['topic_label'],
            'message' => $c['message'],
            'status' => $c['status'],
            'createdAt' => toIsoUtc($c['created_at']),
        ], $rows);
        jsonOk(['contacts' => $contacts]);
    }

    requireCsrfToken();
    $body = readJsonBody();

    if ($method === 'POST') {
        $name = trim((string)($body['name'] ?? ''));
        $email = trim((string)($body['email'] ?? ''));
        $phone = trim((string)($body['phone'] ?? ''));
        $topic = trim((string)($body['topic'] ?? ''));
        $topicLabel = trim((string)($body['topicLabel'] ?? $topic));
        $message = trim((string)($body['message'] ?? ''));

        if (mb_strlen($name) < 2) {
            jsonError('Họ và tên phải có ít nhất 2 ký tự.', 400);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonError('Email không hợp lệ.', 400);
        }
        if (!preg_match('/^[0-9]{10,11}$/', $phone)) {
            jsonError('Số điện thoại phải gồm 10 hoặc 11 chữ số.', 400);
        }
        if ($topic === '') {
            jsonError('Vui lòng chọn chủ đề liên hệ.', 400);
        }
        if (mb_strlen($message) < 10) {
            jsonError('Nội dung chi tiết cần ít nhất 10 ký tự.', 400);
        }

        $id = 'LH-' . substr((string)(time() . random_int(10, 99)), -6);
        $now = nowUtcSql();
        $ins = $db->prepare('INSERT INTO contacts (id, name, email, phone, topic, topic_label, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $ins->execute([$id, $name, $email, $phone, $topic, $topicLabel, $message, 'pending', $now]);

        jsonOk([
            'ticket' => [
                'id' => $id,
                'name' => $name,
                'email' => $email,
                'phone' => $phone,
                'topic' => $topic,
                'topicLabel' => $topicLabel,
                'message' => $message,
                'status' => 'pending',
                'createdAt' => toIsoUtc($now),
            ],
        ], 201);
    }

    requireAdmin($db);

    if ($method === 'PATCH' || $method === 'PUT') {
        $id = trim((string)($body['id'] ?? ''));
        $status = trim((string)($body['status'] ?? 'resolved'));
        if ($id === '' || !in_array($status, ['pending', 'resolved'], true)) {
            jsonError('Thông tin cập nhật không hợp lệ.', 400);
        }
        $upd = $db->prepare('UPDATE contacts SET status = ? WHERE id = ?');
        $upd->execute([$status, $id]);
        if ($upd->rowCount() === 0) {
            $chk = $db->prepare('SELECT id FROM contacts WHERE id = ?');
            $chk->execute([$id]);
            if (!$chk->fetch()) {
                jsonError('Không tìm thấy yêu cầu.', 404);
            }
        }
        jsonOk();
    }

    if ($method === 'DELETE') {
        $id = trim((string)($_GET['id'] ?? ($body['id'] ?? '')));
        if ($id === '') {
            jsonError('Thiếu mã phiếu liên hệ.', 400);
        }
        $del = $db->prepare('DELETE FROM contacts WHERE id = ?');
        $del->execute([$id]);
        jsonOk();
    }

    jsonError('Phương thức không được hỗ trợ.', 405);
} catch (Throwable $e) {
    jsonError('Lỗi xử lý liên hệ: ' . $e->getMessage(), 500);
}
