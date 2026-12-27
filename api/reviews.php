<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/security.php';
require_once __DIR__ . '/helpers/product_mapper.php';

sendCorsHeaders();

function checkReviewEligibility(PDO $db, array $user, string $type, ?string $productId): array
{
    if ($user['role'] === 'admin') {
        return ['eligible' => false, 'reason' => 'admin-cannot-review'];
    }

    if ($type === 'product') {
        $stmt = $db->prepare("SELECT o.id FROM orders o INNER JOIN order_items oi ON oi.order_id = o.id WHERE o.user_id = ? AND o.status <> 'cancelled' AND oi.product_id = ? ORDER BY o.created_at DESC LIMIT 1");
        $stmt->execute([$user['id'], $productId]);
        $matchedOrder = $stmt->fetchColumn();
        if (!$matchedOrder) {
            return ['eligible' => false, 'reason' => 'not-purchased'];
        }
        $revStmt = $db->prepare("SELECT * FROM reviews WHERE type = 'product' AND product_id = ? AND user_id = ? LIMIT 1");
        $revStmt->execute([$productId, $user['id']]);
        $existing = $revStmt->fetch();
    } else {
        $stmt = $db->prepare("SELECT id FROM orders WHERE user_id = ? AND status <> 'cancelled' ORDER BY created_at DESC LIMIT 1");
        $stmt->execute([$user['id']]);
        $matchedOrder = $stmt->fetchColumn();
        if (!$matchedOrder) {
            return ['eligible' => false, 'reason' => 'not-purchased'];
        }
        $revStmt = $db->prepare("SELECT * FROM reviews WHERE type = 'store' AND user_id = ? LIMIT 1");
        $revStmt->execute([$user['id']]);
        $existing = $revStmt->fetch();
    }

    $formattedExisting = $existing ? [
        'id' => $existing['id'],
        'type' => $existing['type'],
        'productId' => $existing['product_id'],
        'productName' => $existing['product_name'],
        'userId' => $existing['user_id'],
        'userName' => $existing['user_name'],
        'userEmail' => $existing['user_email'],
        'orderId' => $existing['order_id'],
        'verifiedPurchase' => (bool)$existing['verified_purchase'],
        'rating' => (int)$existing['rating'],
        'comment' => $existing['comment'],
        'createdAt' => toIsoUtc($existing['created_at']),
        'updatedAt' => toIsoUtc($existing['updated_at'] ?? null),
    ] : null;

    return [
        'eligible' => true,
        'orderId' => $matchedOrder,
        'existingReview' => $formattedExisting,
    ];
}

try {
    $db = getDb();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        $action = strtolower(trim((string)($_GET['action'] ?? '')));
        if ($action === 'eligibility') {
            $user = getAuthenticatedUser($db);
            if (!$user) {
                jsonOk(['eligible' => false, 'reason' => 'not-logged-in']);
            }
            $type = ($_GET['type'] ?? 'product') === 'store' ? 'store' : 'product';
            $productId = isset($_GET['productId']) ? trim((string)$_GET['productId']) : null;
            jsonOk(checkReviewEligibility($db, $user, $type, $productId));
        }

        $productId = isset($_GET['productId']) && trim((string)$_GET['productId']) !== ''
            ? trim((string)$_GET['productId'])
            : null;
        jsonOk(['reviews' => fetchReviewsFormatted($db, $productId)]);
    }

    if ($method === 'POST') {
        $user = requireAuthUser($db);
        requireCsrfToken();
        $body = readJsonBody();
        $type = ($body['type'] ?? 'product') === 'store' ? 'store' : 'product';
        $productId = $type === 'product' ? trim((string)($body['productId'] ?? '')) : null;
        $rating = (int)($body['rating'] ?? 0);
        $comment = trim((string)($body['comment'] ?? ''));

        $elig = checkReviewEligibility($db, $user, $type, $productId);
        if (empty($elig['eligible'])) {
            if (($elig['reason'] ?? '') === 'admin-cannot-review') {
                jsonError('Tài khoản Quản trị viên không thể gửi đánh giá.', 403);
            }
            $msg = $type === 'product'
                ? 'Chỉ khách hàng đã mua sản phẩm này tại T-ZONE mới có thể gửi đánh giá.'
                : 'Chỉ khách hàng đã có đơn hàng tại T-ZONE mới có thể gửi đánh giá trải nghiệm.';
            jsonError($msg, 403);
        }

        if ($rating < 1 || $rating > 5) {
            jsonError('Vui lòng chọn số sao đánh giá từ 1 đến 5.', 400);
        }
        if (mb_strlen($comment) < 8) {
            jsonError('Nội dung đánh giá phải có ít nhất 8 ký tự.', 400);
        }

        $now = nowUtcSql();
        if (!empty($elig['existingReview'])) {
            $revId = $elig['existingReview']['id'];
            $upd = $db->prepare('UPDATE reviews SET rating = ?, comment = ?, updated_at = ? WHERE id = ?');
            $upd->execute([$rating, $comment, $now, $revId]);
            $rows = fetchReviewsFormatted($db, $productId);
            $saved = null;
            foreach ($rows as $r) {
                if ($r['id'] === $revId) {
                    $saved = $r;
                    break;
                }
            }
            jsonOk(['review' => $saved, 'updated' => true]);
        }

        $productName = 'Trải nghiệm mua sắm tại T-ZONE';
        if ($type === 'product' && $productId) {
            $pStmt = $db->prepare('SELECT name FROM products WHERE id = ? LIMIT 1');
            $pStmt->execute([$productId]);
            $pName = $pStmt->fetchColumn();
            $productName = $pName ?: $productId;
        }

        $revId = 'REV-' . strtoupper(base_convert((string)time(), 10, 36)) . strtoupper(bin2hex(random_bytes(2)));
        $ins = $db->prepare('INSERT INTO reviews (id, type, product_id, product_name, user_id, user_name, user_email, order_id, verified_purchase, rating, comment, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, NULL)');
        $ins->execute([
            $revId,
            $type,
            $productId,
            $productName,
            $user['id'],
            $user['full_name'],
            $user['email'],
            $elig['orderId'],
            $rating,
            $comment,
            $now,
        ]);

        $all = fetchReviewsFormatted($db, $productId);
        $created = null;
        foreach ($all as $r) {
            if ($r['id'] === $revId) {
                $created = $r;
                break;
            }
        }
        jsonOk(['review' => $created, 'updated' => false], 201);
    }

    if ($method === 'DELETE') {
        $user = requireAuthUser($db);
        requireCsrfToken();
        $body = readJsonBody();
        $revId = trim((string)($_GET['id'] ?? ($body['id'] ?? '')));
        if ($revId === '') {
            jsonError('Thiếu mã đánh giá.', 400);
        }

        $stmt = $db->prepare('SELECT * FROM reviews WHERE id = ? LIMIT 1');
        $stmt->execute([$revId]);
        $target = $stmt->fetch();
        if (!$target) {
            jsonError('Không tìm thấy đánh giá.', 404);
        }
        if ($user['role'] !== 'admin' && $target['user_id'] !== $user['id']) {
            jsonError('Bạn không có quyền xóa đánh giá này.', 403);
        }

        $del = $db->prepare('DELETE FROM reviews WHERE id = ?');
        $del->execute([$revId]);
        jsonOk();
    }

    jsonError('Phương thức không được hỗ trợ.', 405);
} catch (Throwable $e) {
    jsonError('Lỗi xử lý đánh giá: ' . $e->getMessage(), 500);
}
