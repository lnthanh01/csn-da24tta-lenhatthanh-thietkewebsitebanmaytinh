<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/product_mapper.php';

sendCorsHeaders();

try {
    $db = getDb();
    $code = isset($_GET['code']) ? trim((string)$_GET['code']) : '';
    if ($code !== '') {
        $subtotal = (float)($_GET['subtotal'] ?? 0);
        $shippingFee = (float)($_GET['shippingFee'] ?? 0);
        $res = validateVoucherLogic($db, $code, $subtotal, $shippingFee);
        if (!$res['ok']) {
            jsonError($res['error'], 400);
        }
        jsonOk($res);
    }

    jsonOk(['vouchers' => fetchVouchersList($db)]);
} catch (Throwable $e) {
    jsonError('Lỗi kiểm tra voucher: ' . $e->getMessage(), 500);
}
