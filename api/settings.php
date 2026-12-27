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

    if ($method === 'GET') {
        jsonOk(['settings' => fetchSiteSettingsFormatted($db)]);
    }

    requireAdmin($db);
    requireCsrfToken();
    $body = readJsonBody();

    if ($method === 'POST' && strtolower(trim((string)($body['action'] ?? ''))) === 'reset') {
        $fresh = getDefaultSiteSettings();
        saveSiteSettingsRow($db, $fresh);
        jsonOk(['settings' => $fresh]);
    }

    if ($method === 'PUT' || $method === 'PATCH' || $method === 'POST') {
        $current = fetchSiteSettingsFormatted($db);
        $defaults = getDefaultSiteSettings();
        $next = $current;

        foreach (array_keys($defaults) as $key) {
            if (array_key_exists($key, $body)) {
                $val = trim((string)$body[$key]);
                if ($val !== '') {
                    if (in_array($key, ['logoUrl', 'heroBannerUrl', 'promoBanner1Url', 'promoBanner2Url'], true)) {
                        $val = saveBase64ImageIfNeeded($val);
                    }
                    $next[$key] = $val;
                }
            }
        }

        if ($next['siteName'] === '') {
            jsonError('Tên website không được để trống.', 400);
        }
        if ($next['phone'] === '') {
            jsonError('Số điện thoại không được để trống.', 400);
        }
        if (!filter_var($next['email'], FILTER_VALIDATE_EMAIL)) {
            jsonError('Email liên hệ không hợp lệ.', 400);
        }
        $cleanAcc = preg_replace('/\s+/', '', $next['accountNumber']);
        if (!preg_match('/^[0-9]{4,20}$/', (string)$cleanAcc)) {
            jsonError('Số tài khoản ngân hàng chỉ được gồm chữ số (4–20 số).', 400);
        }
        if (!preg_match('/^[0-9]{6}$/', $next['bankBin'])) {
            jsonError('Mã BIN ngân hàng (NAPAS) phải gồm đúng 6 chữ số.', 400);
        }

        $next['accountNumber'] = (string)$cleanAcc;
        $next['accountName'] = strtoupper($next['accountName']);

        saveSiteSettingsRow($db, $next);
        jsonOk(['settings' => $next]);
    }

    jsonError('Phương thức không được hỗ trợ.', 405);
} catch (InvalidArgumentException $e) {
    jsonError($e->getMessage(), 400);
} catch (Throwable $e) {
    jsonError('Lỗi cài đặt website: ' . $e->getMessage(), 500);
}
