<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/security.php';
require_once __DIR__ . '/helpers/product_mapper.php';

sendCorsHeaders();

try {
    $db = getDb();
    $cartToken = getOrCreateCartToken();
    $csrfToken = getOrCreateCsrfToken();
    $user = getAuthenticatedUser($db);
    $userId = $user ? $user['id'] : null;
    if ($userId !== null) {
        mergeGuestCartToUser($db, $cartToken, $userId);
    }
    $products = fetchProductsHydrated($db);
    $vouchers = fetchVouchersList($db);
    $settings = fetchSiteSettingsFormatted($db);
    $reviews = fetchReviewsFormatted($db);
    $cart = computeCartDetailed($db, $cartToken, $userId);
    $categories = fetchCategoriesTree($db);

    jsonOk([
        'engine' => 'php-mysql',
        'csrfToken' => $csrfToken,
        'user' => $user ? sanitizeUserForClient($user) : null,
        'products' => $products,
        'vouchers' => $vouchers,
        'settings' => $settings,
        'reviews' => $reviews,
        'cart' => $cart['raw'],
        'cartDetailed' => $cart['detailed'],
        'cartCount' => $cart['count'],
        'categories' => $categories,
    ]);
} catch (Throwable $e) {
    jsonError('Lỗi khởi tạo dữ liệu từ MySQL: ' . $e->getMessage(), 500);
}
