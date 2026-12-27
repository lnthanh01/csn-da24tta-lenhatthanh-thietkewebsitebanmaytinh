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

    if ($method === 'GET') {
        $orderId = isset($_GET['id']) ? trim((string)$_GET['id']) : '';
        if ($orderId !== '') {
            $found = fetchOrdersHydrated($db, null, $orderId);
            if (empty($found)) {
                jsonError('Không tìm thấy đơn hàng.', 404);
            }
            $order = $found[0];
            $currentUser = getAuthenticatedUser($db);
            $providedToken = isset($_GET['token']) ? trim((string)$_GET['token']) : '';
            if (!canAccessOrder($order, $currentUser, $providedToken)) {
                jsonError('Bạn không có quyền xem thông tin đơn hàng này. Vui lòng đăng nhập đúng tài khoản hoặc dùng đúng đường dẫn đơn hàng.', 403);
            }
            jsonOk(['order' => $order]);
        }

        $user = requireAuthUser($db);
        $scope = strtolower(trim((string)($_GET['scope'] ?? '')));
        if ($user['role'] === 'admin' && $scope !== 'mine') {
            $orders = fetchOrdersHydrated($db);
        } else {
            $orders = fetchOrdersHydrated($db, $user['id']);
        }
        jsonOk(['orders' => $orders]);
    }

    requireCsrfToken();
    $body = readJsonBody();

    if ($method === 'POST') {
        $currentUser = getAuthenticatedUser($db);
        $currentUserId = $currentUser ? $currentUser['id'] : null;
        if ($currentUserId !== null) {
            mergeGuestCartToUser($db, $cartToken, $currentUserId);
        }
        $cart = computeCartDetailed($db, $cartToken, $currentUserId);
        $detailedCart = $cart['detailed'];
        if (empty($detailedCart)) {
            jsonError('Giỏ hàng đang trống.', 400);
        }

        $customerName = trim((string)($body['customerName'] ?? ''));
        $customerPhone = trim((string)($body['customerPhone'] ?? ''));
        $customerEmail = strtolower(trim((string)($body['customerEmail'] ?? '')));
        $shippingAddress = trim((string)($body['shippingAddress'] ?? ''));
        $note = trim((string)($body['note'] ?? ''));
        $paymentMethod = trim((string)($body['paymentMethod'] ?? 'COD'));
        if (!in_array($paymentMethod, ['COD', 'QR', 'CARD', 'INSTALLMENT'], true)) {
            $paymentMethod = 'COD';
        }
        $voucherCodeInput = trim((string)($body['voucherCode'] ?? ''));

        if (mb_strlen($customerName) < 2) {
            jsonError('Vui lòng nhập họ và tên người nhận.', 400);
        }
        if (!preg_match('/^[0-9]{10,11}$/', $customerPhone)) {
            jsonError('Số điện thoại phải gồm 10 hoặc 11 chữ số.', 400);
        }
        if (!filter_var($customerEmail, FILTER_VALIDATE_EMAIL)) {
            jsonError('Email nhận thông báo không hợp lệ.', 400);
        }
        if (mb_strlen($shippingAddress) < 8) {
            jsonError('Vui lòng nhập địa chỉ giao hàng chi tiết.', 400);
        }

        $neededByProductId = [];
        foreach ($detailedCart as $item) {
            if (!empty($item['outOfStock']) || (int)$item['qty'] <= 0) {
                jsonError('Sản phẩm "' . $item['name'] . '" hiện đã hết hàng hoặc không đủ tồn kho. Vui lòng xóa khỏi giỏ trước khi đặt.', 400);
            }
            $pid = $item['productId'];
            $neededByProductId[$pid] = ($neededByProductId[$pid] ?? 0) + (int)$item['qty'];
        }

        $subtotal = 0;
        foreach ($detailedCart as $it) {
            $subtotal += (int)$it['lineTotal'];
        }
        $shippingFee = $subtotal >= 5000000 ? 0 : 50000;
        $discountAmount = 0;
        $appliedVoucherCode = '';

        if ($voucherCodeInput !== '') {
            $vRes = validateVoucherLogic($db, $voucherCodeInput, $subtotal, $shippingFee);
            if (empty($vRes['ok'])) {
                jsonError((string)($vRes['error'] ?? 'Mã giảm giá không hợp lệ.'), 400);
            }
            $discountAmount = (int)$vRes['discountAmount'];
            $appliedVoucherCode = $vRes['voucher']['code'];
        }

        $totalAmount = max(0, $subtotal + $shippingFee - $discountAmount);
        $now = nowUtcSql();

        $db->beginTransaction();
        try {
            $lockStmt = $db->prepare('SELECT id, name, stock, price, cost_price FROM products WHERE id = ? FOR UPDATE');
            $updStockStmt = $db->prepare('UPDATE products SET stock = ?, updated_at = ? WHERE id = ?');

            foreach ($neededByProductId as $pid => $neededQty) {
                $lockStmt->execute([$pid]);
                $prodRow = $lockStmt->fetch();
                $avail = $prodRow ? (int)$prodRow['stock'] : 0;
                if (!$prodRow || $avail < $neededQty) {
                    $db->rollBack();
                    $pname = $prodRow ? $prodRow['name'] : $pid;
                    jsonError('Sản phẩm "' . $pname . '" chỉ còn ' . $avail . ' sản phẩm trong kho.', 409);
                }
                $updStockStmt->execute([max(0, $avail - $neededQty), $now, $pid]);
            }

            $orderId = 'TZ' . gmdate('ymd') . '-' . (string)random_int(100, 999);
            $chkId = $db->prepare('SELECT id FROM orders WHERE id = ?');
            while (true) {
                $chkId->execute([$orderId]);
                if (!$chkId->fetch()) {
                    break;
                }
                $orderId = 'TZ' . gmdate('ymd') . '-' . (string)random_int(100, 999);
            }

            $isQR = $paymentMethod === 'QR';
            $isCOD = $paymentMethod === 'COD';
            $paymentStatus = $isQR ? 'awaiting_payment' : ($isCOD ? 'unpaid' : 'paid');
            $orderStatus = ($isCOD || $isQR) ? 'pending' : 'shipping';
            $verifiedAt = (!$isQR && !$isCOD) ? $now : null;
            $verifiedBy = (!$isQR && !$isCOD) ? 'Hệ thống' : null;
            $accessToken = bin2hex(random_bytes(16));

            $insOrder = $db->prepare('INSERT INTO orders (id, user_id, access_token, customer_name, customer_phone, customer_email, shipping_address, note, payment_method, payment_status, payment_confirmed_at, payment_verified_at, payment_verified_by, voucher_code, discount_amount, shipping_fee, subtotal, total_amount, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $insOrder->execute([
                $orderId,
                $currentUser ? $currentUser['id'] : null,
                $accessToken,
                $customerName,
                $customerPhone,
                $customerEmail,
                $shippingAddress,
                $note,
                $paymentMethod,
                $paymentStatus,
                $verifiedAt,
                $verifiedBy,
                $appliedVoucherCode,
                $discountAmount,
                $shippingFee,
                $subtotal,
                $totalAmount,
                $orderStatus,
                $now,
                $now,
            ]);

            $insItem = $db->prepare('INSERT INTO order_items (order_id, product_id, sku, product_name, config_label, unit_price, cost_price, qty, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
            foreach ($detailedCart as $it) {
                $insItem->execute([
                    $orderId,
                    $it['productId'],
                    $it['sku'],
                    $it['name'],
                    $it['configLabel'],
                    (int)$it['unitPrice'],
                    (int)$it['costPrice'],
                    (int)$it['qty'],
                    $it['image'],
                ]);
            }

            clearCartItems($db, $cartToken, $currentUserId);

            $db->commit();
        } catch (Throwable $e) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            throw $e;
        }

        if ($currentUserId === null) {
            startAppSession();
            if (!isset($_SESSION['guest_order_ids']) || !is_array($_SESSION['guest_order_ids'])) {
                $_SESSION['guest_order_ids'] = [];
            }
            $_SESSION['guest_order_ids'][] = $orderId;
        }

        $created = fetchOrdersHydrated($db, null, $orderId);
        jsonOk(['order' => $created[0] ?? null], 201);
    }

    if ($method === 'PATCH' || $method === 'PUT') {
        $action = strtolower(trim((string)($body['action'] ?? '')));
        $orderId = trim((string)($body['orderId'] ?? ($body['id'] ?? '')));
        if ($orderId === '') {
            jsonError('Thiếu mã đơn hàng.', 400);
        }

        if ($action === 'confirm_transfer') {
            $found = fetchOrdersHydrated($db, null, $orderId);
            if (empty($found)) {
                jsonError('Không tìm thấy đơn hàng.', 404);
            }
            $target = $found[0];
            $currentUser = getAuthenticatedUser($db);
            $providedToken = trim((string)($body['token'] ?? ($_GET['token'] ?? '')));
            if (!canAccessOrder($target, $currentUser, $providedToken)) {
                jsonError('Bạn không có quyền xác nhận chuyển khoản cho đơn hàng này.', 403);
            }
            if ($target['status'] === 'cancelled') {
                jsonError('Đơn hàng này đã bị hủy.', 400);
            }
            if ($target['paymentMethod'] !== 'QR') {
                jsonError('Đơn hàng này không sử dụng thanh toán QR.', 400);
            }
            if ($target['paymentStatus'] === 'paid') {
                jsonOk(['order' => $target, 'alreadyPaid' => true]);
            }

            $now = nowUtcSql();
            $upd = $db->prepare("UPDATE orders SET payment_status = 'pending_verification', payment_confirmed_at = COALESCE(payment_confirmed_at, ?), updated_at = ? WHERE id = ?");
            $upd->execute([$now, $now, $orderId]);
            $updated = fetchOrdersHydrated($db, null, $orderId);
            jsonOk(['order' => $updated[0] ?? null]);
        }

        if ($action === 'verify_payment') {
            $admin = requireAdmin($db);
            $found = fetchOrdersHydrated($db, null, $orderId);
            if (empty($found)) {
                jsonError('Không tìm thấy đơn hàng.', 404);
            }
            if ($found[0]['status'] === 'cancelled') {
                jsonError('Không thể xác nhận thanh toán cho đơn hàng đã hủy.', 400);
            }

            $now = nowUtcSql();
            $verifiedBy = $admin['full_name'] ?: $admin['email'];
            $upd = $db->prepare("UPDATE orders SET payment_status = 'paid', payment_verified_at = ?, payment_verified_by = ?, updated_at = ? WHERE id = ?");
            $upd->execute([$now, $verifiedBy, $now, $orderId]);

            $updated = fetchOrdersHydrated($db, null, $orderId);
            jsonOk(['order' => $updated[0] ?? null]);
        }

        if ($action === 'update_status') {
            requireAdmin($db);
            $newStatus = trim((string)($body['status'] ?? ''));
            if (!in_array($newStatus, ['pending', 'shipping', 'completed', 'cancelled'], true)) {
                jsonError('Trạng thái đơn hàng không hợp lệ.', 400);
            }

            $db->beginTransaction();
            try {
                $stmt = $db->prepare('SELECT * FROM orders WHERE id = ? FOR UPDATE');
                $stmt->execute([$orderId]);
                $orderRow = $stmt->fetch();
                if (!$orderRow) {
                    $db->rollBack();
                    jsonError('Không tìm thấy đơn hàng.', 404);
                }

                $prevStatus = $orderRow['status'];
                $now = nowUtcSql();

                if ($prevStatus !== $newStatus) {
                    $itemsStmt = $db->prepare('SELECT product_id, SUM(qty) AS total_qty FROM order_items WHERE order_id = ? GROUP BY product_id');
                    $itemsStmt->execute([$orderId]);
                    $itemGroups = $itemsStmt->fetchAll();

                    $lockProd = $db->prepare('SELECT id, stock FROM products WHERE id = ? FOR UPDATE');
                    $updProd = $db->prepare('UPDATE products SET stock = ?, updated_at = ? WHERE id = ?');

                    if ($prevStatus !== 'cancelled' && $newStatus === 'cancelled') {
                        foreach ($itemGroups as $ig) {
                            $lockProd->execute([$ig['product_id']]);
                            $p = $lockProd->fetch();
                            if ($p) {
                                $updProd->execute([(int)$p['stock'] + (int)$ig['total_qty'], $now, $p['id']]);
                            }
                        }
                    } elseif ($prevStatus === 'cancelled' && $newStatus !== 'cancelled') {
                        foreach ($itemGroups as $ig) {
                            $lockProd->execute([$ig['product_id']]);
                            $p = $lockProd->fetch();
                            if (!$p || (int)$p['stock'] < (int)$ig['total_qty']) {
                                $db->rollBack();
                                jsonError('Không đủ tồn kho để khôi phục đơn hàng này.', 400);
                            }
                        }
                        foreach ($itemGroups as $ig) {
                            $lockProd->execute([$ig['product_id']]);
                            $p = $lockProd->fetch();
                            $updProd->execute([(int)$p['stock'] - (int)$ig['total_qty'], $now, $p['id']]);
                        }
                    }

                    $nextPayStatus = $orderRow['payment_status'];
                    $nextVerifiedAt = $orderRow['payment_verified_at'];
                    if ($newStatus === 'completed' && $orderRow['payment_method'] === 'COD' && $nextPayStatus !== 'paid') {
                        $nextPayStatus = 'paid';
                        $nextVerifiedAt = $nextVerifiedAt ?: $now;
                    }

                    $updOrd = $db->prepare('UPDATE orders SET status = ?, payment_status = ?, payment_verified_at = ?, updated_at = ? WHERE id = ?');
                    $updOrd->execute([$newStatus, $nextPayStatus, $nextVerifiedAt, $now, $orderId]);
                }

                $db->commit();
            } catch (Throwable $e) {
                if ($db->inTransaction()) {
                    $db->rollBack();
                }
                throw $e;
            }

            $updated = fetchOrdersHydrated($db, null, $orderId);
            jsonOk(['order' => $updated[0] ?? null]);
        }

        jsonError('Hành động đơn hàng không hợp lệ.', 400);
    }

    jsonError('Phương thức không được hỗ trợ.', 405);
} catch (Throwable $e) {
    jsonError('Lỗi xử lý đơn hàng: ' . $e->getMessage(), 500);
}
