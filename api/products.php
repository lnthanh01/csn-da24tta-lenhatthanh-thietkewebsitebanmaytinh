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
        $id = isset($_GET['id']) ? trim((string)$_GET['id']) : null;
        if ($id !== null && $id !== '') {
            $items = fetchProductsHydrated($db, $id);
            if (empty($items)) {
                jsonError('Không tìm thấy sản phẩm.', 404);
            }
            jsonOk(['product' => $items[0]]);
        }

        $filterKeys = ['paginate', 'page', 'limit', 'category', 'sub', 'component', 'brand', 'price', 'minPrice', 'maxPrice', 'q', 'search', 'sort'];
        $hasFilterQuery = false;
        foreach ($filterKeys as $fk) {
            if (isset($_GET[$fk]) && $_GET[$fk] !== '') {
                $hasFilterQuery = true;
                break;
            }
        }

        if ($hasFilterQuery) {
            $paged = fetchProductsFilteredPaginated($db, $_GET);
            jsonOk($paged);
        }

        $products = fetchProductsHydrated($db);
        jsonOk([
            'products' => $products,
            'inventory' => computeInventorySummary($products),
        ]);
    }

    requireAdmin($db);
    requireCsrfToken();
    $body = readJsonBody();

    if ($method === 'POST') {
        $res = upsertProductRecord($db, $body, null);
        if (!$res['ok']) {
            jsonError($res['error'], (int)($res['status'] ?? 400));
        }
        jsonOk(['product' => $res['product']], 201);
    }

    if ($method === 'PUT' || $method === 'PATCH') {
        $id = trim((string)($body['id'] ?? ($_GET['id'] ?? '')));
        if ($id === '') {
            jsonError('Thiếu mã sản phẩm.', 400);
        }

        $action = strtolower(trim((string)($body['action'] ?? '')));
        if ($action === 'adjust_stock') {
            $delta = (int)($body['delta'] ?? 0);
            $db->beginTransaction();
            try {
                $stmt = $db->prepare('SELECT stock FROM products WHERE id = ? FOR UPDATE');
                $stmt->execute([$id]);
                $row = $stmt->fetch();
                if (!$row) {
                    $db->rollBack();
                    jsonError('Không tìm thấy sản phẩm.', 404);
                }
                $nextStock = max(0, (int)$row['stock'] + $delta);
                $upd = $db->prepare('UPDATE products SET stock = ?, updated_at = ? WHERE id = ?');
                $upd->execute([$nextStock, nowUtcSql(), $id]);
                $db->commit();
                $saved = fetchProductsHydrated($db, $id);
                jsonOk(['product' => $saved[0] ?? null]);
            } catch (Throwable $e) {
                $db->rollBack();
                throw $e;
            }
        }

        if ($action === 'set_stock') {
            $qty = max(0, (int)($body['stock'] ?? 0));
            $upd = $db->prepare('UPDATE products SET stock = ?, updated_at = ? WHERE id = ?');
            $upd->execute([$qty, nowUtcSql(), $id]);
            if ($upd->rowCount() === 0) {
                $chk = $db->prepare('SELECT id FROM products WHERE id = ?');
                $chk->execute([$id]);
                if (!$chk->fetch()) {
                    jsonError('Không tìm thấy sản phẩm.', 404);
                }
            }
            $saved = fetchProductsHydrated($db, $id);
            jsonOk(['product' => $saved[0] ?? null]);
        }

        if ($action === 'set_avatar') {
            $res = upsertProductRecord($db, ['avatarIndex' => (int)($body['avatarIndex'] ?? 0)], $id);
            if (!$res['ok']) {
                jsonError($res['error'], (int)($res['status'] ?? 400));
            }
            jsonOk(['product' => $res['product']]);
        }

        $res = upsertProductRecord($db, $body, $id);
        if (!$res['ok']) {
            jsonError($res['error'], (int)($res['status'] ?? 400));
        }
        jsonOk(['product' => $res['product']]);
    }

    if ($method === 'DELETE') {
        $id = trim((string)($_GET['id'] ?? ($body['id'] ?? '')));
        if ($id === '') {
            jsonError('Thiếu mã sản phẩm cần xóa.', 400);
        }
        $del = $db->prepare('DELETE FROM products WHERE id = ?');
        $del->execute([$id]);
        if ($del->rowCount() === 0) {
            jsonError('Không tìm thấy sản phẩm cần xóa.', 404);
        }
        jsonOk();
    }

    jsonError('Phương thức không được hỗ trợ.', 405);
} catch (Throwable $e) {
    jsonError('Lỗi xử lý sản phẩm: ' . $e->getMessage(), 500);
}
