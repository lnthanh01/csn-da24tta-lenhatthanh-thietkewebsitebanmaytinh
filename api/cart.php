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
    $cartToken = getOrCreateCartToken();
    $user = getAuthenticatedUser($db);
    $userId = $user ? $user['id'] : null;
    if ($userId !== null) {
        mergeGuestCartToUser($db, $cartToken, $userId);
    }
    $scope = getCartOwnerScope($cartToken, $userId);

    if ($method === 'GET') {
        $cart = computeCartDetailed($db, $cartToken, $userId);
        jsonOk([
            'cart' => $cart['raw'],
            'cartDetailed' => $cart['detailed'],
            'cartCount' => $cart['count'],
        ]);
    }

    requireCsrfToken();
    $body = readJsonBody();

    if ($method === 'POST') {
        $productId = trim((string)($body['productId'] ?? ''));
        $configLabel = trim((string)($body['configLabel'] ?? ''));
        $addQty = max(1, (int)($body['qty'] ?? 1));

        $prods = fetchProductsHydrated($db, $productId);
        if (empty($prods)) {
            jsonError('Sản phẩm không tồn tại.', 404);
        }
        $product = $prods[0];
        if ($product['stock'] <= 0) {
            jsonError('Sản phẩm tạm hết hàng.', 400);
        }

        if ($configLabel === '') {
            $configLabel = $product['configs'][0]['label'] ?? 'Tiêu chuẩn';
        }

        $sumStmt = $db->prepare('SELECT COALESCE(SUM(qty), 0) FROM cart_items WHERE ' . $scope['where'] . ' AND product_id = ?');
        $sumStmt->execute(array_merge($scope['params'], [$productId]));
        $currentTotal = (int)$sumStmt->fetchColumn();

        if ($currentTotal + $addQty > $product['stock']) {
            jsonError('Kho chỉ còn ' . $product['stock'] . ' sản phẩm "' . $product['name'] . '".', 400);
        }

        $existingStmt = $db->prepare('SELECT id, qty FROM cart_items WHERE ' . $scope['where'] . ' AND product_id = ? AND config_label = ? LIMIT 1');
        $existingStmt->execute(array_merge($scope['params'], [$productId, $configLabel]));
        $existing = $existingStmt->fetch();
        $now = nowUtcSql();

        if ($existing) {
            $upd = $db->prepare('UPDATE cart_items SET qty = ?, updated_at = ? WHERE id = ?');
            $upd->execute([(int)$existing['qty'] + $addQty, $now, $existing['id']]);
        } else {
            $ins = $db->prepare('INSERT INTO cart_items (cart_token, user_id, product_id, config_label, qty, updated_at) VALUES (?, ?, ?, ?, ?, ?)');
            $ins->execute([$scope['storageToken'], $userId, $productId, $configLabel, $addQty, $now]);
        }

        $cart = computeCartDetailed($db, $cartToken, $userId);
        jsonOk([
            'cart' => $cart['raw'],
            'cartDetailed' => $cart['detailed'],
            'cartCount' => $cart['count'],
            'product' => $product,
        ]);
    }

    if ($method === 'PUT' || $method === 'PATCH') {
        $itemKey = (string)($body['key'] ?? '');
        $parts = explode('::', $itemKey, 2);
        $productId = trim((string)($body['productId'] ?? ($parts[0] ?? '')));
        $configLabel = trim((string)($body['configLabel'] ?? ($parts[1] ?? '')));
        $targetQty = max(1, (int)($body['qty'] ?? 1));

        if ($productId === '') {
            jsonError('Không tìm thấy sản phẩm trong giỏ.', 400);
        }

        $prods = fetchProductsHydrated($db, $productId);
        if (empty($prods) || $prods[0]['stock'] <= 0) {
            $del = $db->prepare('DELETE FROM cart_items WHERE ' . $scope['where'] . ' AND product_id = ? AND config_label = ?');
            $del->execute(array_merge($scope['params'], [$productId, $configLabel]));
            $cart = computeCartDetailed($db, $cartToken, $userId);
            jsonError('Sản phẩm đã hết hàng hoặc không còn tồn tại.', 400, [
                'cart' => $cart['raw'],
                'cartDetailed' => $cart['detailed'],
                'cartCount' => $cart['count'],
            ]);
        }

        $product = $prods[0];
        $otherStmt = $db->prepare('SELECT COALESCE(SUM(qty), 0) FROM cart_items WHERE ' . $scope['where'] . ' AND product_id = ? AND config_label <> ?');
        $otherStmt->execute(array_merge($scope['params'], [$productId, $configLabel]));
        $otherQty = (int)$otherStmt->fetchColumn();
        $remainingStock = (int)$product['stock'] - $otherQty;

        if ($remainingStock <= 0) {
            $del = $db->prepare('DELETE FROM cart_items WHERE ' . $scope['where'] . ' AND product_id = ? AND config_label = ?');
            $del->execute(array_merge($scope['params'], [$productId, $configLabel]));
            $cart = computeCartDetailed($db, $cartToken, $userId);
            jsonError('Số lượng vượt quá tồn kho hiện có (' . $product['stock'] . ' sản phẩm).', 400, [
                'cart' => $cart['raw'],
                'cartDetailed' => $cart['detailed'],
                'cartCount' => $cart['count'],
            ]);
        }

        $maxAllowed = $remainingStock;

        if ($targetQty > $maxAllowed) {
            $upd = $db->prepare('UPDATE cart_items SET qty = ?, updated_at = ? WHERE ' . $scope['where'] . ' AND product_id = ? AND config_label = ?');
            $upd->execute(array_merge([$maxAllowed, nowUtcSql()], $scope['params'], [$productId, $configLabel]));
            $cart = computeCartDetailed($db, $cartToken, $userId);
            jsonError('Số lượng vượt quá tồn kho hiện có (' . $product['stock'] . ' sản phẩm).', 400, [
                'clampedQty' => $maxAllowed,
                'cart' => $cart['raw'],
                'cartDetailed' => $cart['detailed'],
                'cartCount' => $cart['count'],
            ]);
        }

        $upd = $db->prepare('UPDATE cart_items SET qty = ?, updated_at = ? WHERE ' . $scope['where'] . ' AND product_id = ? AND config_label = ?');
        $upd->execute(array_merge([$targetQty, nowUtcSql()], $scope['params'], [$productId, $configLabel]));

        $cart = computeCartDetailed($db, $cartToken, $userId);
        jsonOk([
            'qty' => $targetQty,
            'cart' => $cart['raw'],
            'cartDetailed' => $cart['detailed'],
            'cartCount' => $cart['count'],
        ]);
    }

    if ($method === 'DELETE') {
        $clearAll = !empty($_GET['clear']) || !empty($body['clear']);
        if ($clearAll) {
            clearCartItems($db, $cartToken, $userId);
        } else {
            $itemKey = (string)($_GET['key'] ?? ($body['key'] ?? ''));
            $parts = explode('::', $itemKey, 2);
            $productId = trim((string)($body['productId'] ?? $_GET['productId'] ?? ($parts[0] ?? '')));
            $configLabel = trim((string)($body['configLabel'] ?? $_GET['configLabel'] ?? ($parts[1] ?? '')));
            if ($productId === '') {
                jsonError('Thiếu mã sản phẩm cần xóa.', 400);
            }
            $del = $db->prepare('DELETE FROM cart_items WHERE ' . $scope['where'] . ' AND product_id = ? AND config_label = ?');
            $del->execute(array_merge($scope['params'], [$productId, $configLabel]));
        }

        $cart = computeCartDetailed($db, $cartToken, $userId);
        jsonOk([
            'cart' => $cart['raw'],
            'cartDetailed' => $cart['detailed'],
            'cartCount' => $cart['count'],
        ]);
    }

    jsonError('Phương thức không được hỗ trợ.', 405);
} catch (Throwable $e) {
    jsonError('Lỗi giỏ hàng: ' . $e->getMessage(), 500);
}
