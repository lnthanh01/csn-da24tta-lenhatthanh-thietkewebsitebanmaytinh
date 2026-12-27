<?php
declare(strict_types=1);

function getDefaultSiteSettings(): array
{
    return [
        'siteName' => 'T-ZONE',
        'siteTitleSuffix' => 'Siêu Thị Máy Tính & Laptop Gaming Hàng Đầu',
        'logoUrl' => 'assets/logo.png',
        'footerDesc' => 'T-ZONE - Hệ thống bán lẻ máy tính, laptop gaming, linh kiện điện tử và thiết bị công nghệ chính hãng hàng đầu Việt Nam. Cam kết dịch vụ tận tâm và hậu mãi vượt trội.',
        'address' => 'P5 Nguyễn Thiện Thành, Phường 5, TP. Trà Vinh',
        'phone' => '0369 418 837',
        'email' => 'lenhatthanh2k9@gmail.com',
        'workingHours' => '08:00 – 21:00 (Làm việc cả ngày lễ)',
        'heroBannerUrl' => 'assets/image/banners/banner-hero.jpg',
        'heroTag' => 'THẾ HỆ MỚI 2026',
        'heroTitle' => 'Đỉnh Cao Sức Mạnh PC & Laptop AI',
        'heroDesc' => 'Trang bị vi xử lý Intel Core Gen 14, AMD Ryzen Zen 4 và GPU NVIDIA GeForce RTX 40 Series. Trải nghiệm chiến game 4K mượt mà vượt trội!',
        'promoBanner1Url' => 'assets/image/banners/banner-promo1.jpg',
        'promoTitle1' => 'Laptop Gaming Giảm Sốc',
        'promoDesc1' => 'Tặng trọn bộ Balo Gaming + Chuột không dây cao cấp',
        'promoBanner2Url' => 'assets/image/banners/banner-promo2.jpg',
        'promoTitle2' => 'Build PC Chuyên Nghiệp',
        'promoDesc2' => 'Tặng ngay gói tản nhiệt nước AIO ARGB 360 trị giá 2.500.000₫',
        'bankCode' => 'ACB',
        'bankName' => 'Ngân hàng TMCP Á Châu (ACB)',
        'bankBin' => '970416',
        'accountNumber' => '27175251',
        'accountName' => 'LE NHAT THANH',
    ];
}

function fetchCategoriesTree(PDO $db): array
{
    $cats = $db->query('SELECT * FROM categories ORDER BY sort_order ASC, id ASC')->fetchAll();
    $subs = $db->query('SELECT * FROM subcategories ORDER BY sort_order ASC, id ASC')->fetchAll();
    $subByCat = [];
    foreach ($subs as $s) {
        $subByCat[$s['category_id']][] = [
            'id' => $s['id'],
            'label' => $s['label'],
        ];
    }
    $tree = [];
    foreach ($cats as $c) {
        $tree[] = [
            'id' => $c['id'],
            'label' => $c['label'],
            'shortLabel' => $c['short_label'],
            'icon' => $c['icon'],
            'description' => $c['description'],
            'children' => $subByCat[$c['id']] ?? [],
        ];
    }
    return $tree;
}

function resolveCategoryPair(PDO $db, string $category, string $subCategory): array
{
    $tree = fetchCategoriesTree($db);
    $legacyMap = [
        'laptop-gaming' => ['category' => 'laptop', 'subCategory' => 'laptop-gaming'],
        'laptop-office' => ['category' => 'laptop', 'subCategory' => 'laptop-office'],
        'pc-gaming' => ['category' => 'pc', 'subCategory' => ''],
    ];

    $rawCat = trim($category);
    $rawSub = trim($subCategory);

    foreach ($tree as $parent) {
        foreach ($parent['children'] as $child) {
            if ($child['id'] === $rawCat) {
                return ['category' => $parent['id'], 'subCategory' => $rawCat];
            }
        }
    }

    if (isset($legacyMap[$rawCat])) {
        $mapped = $legacyMap[$rawCat];
        $resolvedSub = $rawSub !== '' ? $rawSub : $mapped['subCategory'];
        foreach ($tree as $parent) {
            if ($parent['id'] === $mapped['category']) {
                if ($resolvedSub === '' && !empty($parent['children'])) {
                    $resolvedSub = $parent['children'][0]['id'];
                }
                return ['category' => $mapped['category'], 'subCategory' => $resolvedSub];
            }
        }
    }

    foreach ($tree as $parent) {
        if ($parent['id'] === $rawCat) {
            $validSub = '';
            foreach ($parent['children'] as $child) {
                if ($child['id'] === $rawSub) {
                    $validSub = $child['id'];
                    break;
                }
            }
            if ($validSub === '' && !empty($parent['children'])) {
                $validSub = $parent['children'][0]['id'];
            }
            return ['category' => $parent['id'], 'subCategory' => $validSub];
        }
    }

    if (!empty($tree)) {
        return [
            'category' => $tree[0]['id'],
            'subCategory' => !empty($tree[0]['children']) ? $tree[0]['children'][0]['id'] : '',
        ];
    }
    return ['category' => 'laptop', 'subCategory' => 'laptop-gaming'];
}

function fetchProductsHydrated(PDO $db, ?string $productId = null): array
{
    if ($productId !== null) {
        $stmt = $db->prepare('SELECT * FROM products WHERE id = ? LIMIT 1');
        $stmt->execute([$productId]);
        $rows = $stmt->fetchAll();
    } else {
        $rows = $db->query('SELECT * FROM products ORDER BY created_at DESC, id ASC')->fetchAll();
    }

    return fetchProductsHydratedByRows($db, $rows);
}

/**
 * Tìm kiếm, lọc đa tiêu chí, sắp xếp và phân trang trực tiếp trên MySQL.
 */
function fetchProductsFilteredPaginated(PDO $db, array $filters): array
{
    $category = trim((string)($filters['category'] ?? 'all'));
    $sub = trim((string)($filters['sub'] ?? ''));
    $component = trim((string)($filters['component'] ?? 'all'));
    $brand = trim((string)($filters['brand'] ?? 'all'));
    $priceRange = trim((string)($filters['price'] ?? 'all'));
    $minPrice = isset($filters['minPrice']) && $filters['minPrice'] !== '' ? (int)$filters['minPrice'] : null;
    $maxPrice = isset($filters['maxPrice']) && $filters['maxPrice'] !== '' ? (int)$filters['maxPrice'] : null;
    $keyword = trim((string)($filters['q'] ?? ($filters['search'] ?? '')));
    $sort = trim((string)($filters['sort'] ?? 'default'));
    $page = max(1, (int)($filters['page'] ?? 1));
    $limit = max(1, min(100, (int)($filters['limit'] ?? 12)));

    $where = [];
    $params = [];

    if ($category !== '' && $category !== 'all') {
        $where[] = 'p.category_id = ?';
        $params[] = $category;
    }
    if ($sub !== '') {
        $where[] = 'p.subcategory_id = ?';
        $params[] = $sub;
    }
    if ($component !== '' && $component !== 'all') {
        $where[] = 'EXISTS (SELECT 1 FROM product_components pc WHERE pc.product_id = p.id AND pc.component_tag = ?)';
        $params[] = $component;
    }
    if ($brand !== '' && $brand !== 'all') {
        $where[] = 'LOWER(p.brand) = LOWER(?)';
        $params[] = $brand;
    }

    if ($priceRange === 'under-15m') {
        $where[] = 'p.price < 15000000';
    } elseif ($priceRange === '15m-25m') {
        $where[] = 'p.price >= 15000000 AND p.price <= 25000000';
    } elseif ($priceRange === '25m-40m') {
        $where[] = 'p.price > 25000000 AND p.price <= 40000000';
    } elseif ($priceRange === 'over-40m') {
        $where[] = 'p.price > 40000000';
    }
    if ($minPrice !== null) {
        $where[] = 'p.price >= ?';
        $params[] = $minPrice;
    }
    if ($maxPrice !== null) {
        $where[] = 'p.price <= ?';
        $params[] = $maxPrice;
    }

    if ($keyword !== '') {
        $like = '%' . $keyword . '%';
        $where[] = '(p.name LIKE ? OR p.sku LIKE ? OR p.brand LIKE ? OR p.specs_summary LIKE ? OR EXISTS (SELECT 1 FROM product_specs ps WHERE ps.product_id = p.id AND (ps.spec_key LIKE ? OR ps.spec_value LIKE ?)))';
        array_push($params, $like, $like, $like, $like, $like, $like);
    }

    $whereSql = empty($where) ? '' : ('WHERE ' . implode(' AND ', $where));

    $totalAll = (int)$db->query('SELECT COUNT(*) FROM products')->fetchColumn();
    $cntStmt = $db->prepare("SELECT COUNT(*) FROM products p {$whereSql}");
    $cntStmt->execute($params);
    $total = (int)$cntStmt->fetchColumn();
    $totalPages = max(1, (int)ceil($total / $limit));
    if ($page > $totalPages) {
        $page = $totalPages;
    }
    $offset = ($page - 1) * $limit;

    $joinRating = '';
    $orderSql = 'ORDER BY p.created_at DESC, p.id ASC';
    if ($sort === 'price-asc') {
        $orderSql = 'ORDER BY p.price ASC, p.id ASC';
    } elseif ($sort === 'price-desc') {
        $orderSql = 'ORDER BY p.price DESC, p.id ASC';
    } elseif ($sort === 'rating-desc') {
        $joinRating = "LEFT JOIN (SELECT product_id, AVG(rating) AS avg_rating, COUNT(*) AS review_cnt FROM reviews WHERE type = 'product' GROUP BY product_id) r ON r.product_id = p.id";
        $orderSql = 'ORDER BY COALESCE(r.avg_rating, 0) DESC, COALESCE(r.review_cnt, 0) DESC, p.id ASC';
    }

    $idSql = "SELECT p.id FROM products p {$joinRating} {$whereSql} {$orderSql} LIMIT {$limit} OFFSET {$offset}";
    $idStmt = $db->prepare($idSql);
    $idStmt->execute($params);
    $pageIds = $idStmt->fetchAll(PDO::FETCH_COLUMN);

    $hydrated = [];
    if (!empty($pageIds)) {
        $placeholders = implode(',', array_fill(0, count($pageIds), '?'));
        $rowsStmt = $db->prepare("SELECT * FROM products WHERE id IN ($placeholders)");
        $rowsStmt->execute($pageIds);
        $rawRows = $rowsStmt->fetchAll();

        // Hydrate bằng danh sách ID đã lọc và giữ đúng thứ tự sắp xếp
        $allHydrated = fetchProductsHydratedByRows($db, $rawRows);
        $byId = [];
        foreach ($allHydrated as $item) {
            $byId[$item['id']] = $item;
        }
        foreach ($pageIds as $pid) {
            if (isset($byId[$pid])) {
                $hydrated[] = $byId[$pid];
            }
        }
    }

    return [
        'products' => $hydrated,
        'pagination' => [
            'page' => $page,
            'limit' => $limit,
            'total' => $total,
            'totalPages' => $totalPages,
            'totalAll' => $totalAll,
        ],
    ];
}

function fetchProductsHydratedByRows(PDO $db, array $rows): array
{
    if (empty($rows)) {
        return [];
    }

    $ids = array_column($rows, 'id');
    $placeholders = implode(',', array_fill(0, count($ids), '?'));

    $loadGrouped = static function (string $sql) use ($db, $ids): array {
        $st = $db->prepare($sql);
        $st->execute($ids);
        $map = [];
        foreach ($st->fetchAll() as $r) {
            $map[$r['product_id']][] = $r;
        }
        return $map;
    };

    $imagesMap = $loadGrouped("SELECT product_id, image_url FROM product_images WHERE product_id IN ($placeholders) ORDER BY sort_order ASC, id ASC");
    $configsMap = $loadGrouped("SELECT product_id, label, extra_price FROM product_configs WHERE product_id IN ($placeholders) ORDER BY sort_order ASC, id ASC");
    $giftsMap = $loadGrouped("SELECT product_id, gift_text FROM product_gifts WHERE product_id IN ($placeholders) ORDER BY sort_order ASC, id ASC");
    $specsMap = $loadGrouped("SELECT product_id, spec_key, spec_value FROM product_specs WHERE product_id IN ($placeholders) ORDER BY sort_order ASC, id ASC");
    $compMap = $loadGrouped("SELECT product_id, component_tag FROM product_components WHERE product_id IN ($placeholders)");

    $revStmt = $db->prepare("SELECT product_id, COUNT(*) AS cnt, AVG(rating) AS avg_rating FROM reviews WHERE type = 'product' AND product_id IN ($placeholders) GROUP BY product_id");
    $revStmt->execute($ids);
    $ratingMap = [];
    foreach ($revStmt->fetchAll() as $r) {
        $ratingMap[$r['product_id']] = [
            'reviewCount' => (int)$r['cnt'],
            'rating' => round((float)$r['avg_rating'], 1),
        ];
    }

    $result = [];
    foreach ($rows as $row) {
        $pid = $row['id'];
        $images = array_map(static fn($x) => $x['image_url'], $imagesMap[$pid] ?? []);
        if (empty($images)) {
            $images = ['assets/logo.png'];
        }
        $avatarIdx = max(0, min((int)$row['avatar_index'], count($images) - 1));

        $configs = array_map(static fn($x) => [
            'label' => $x['label'],
            'extraPrice' => (int)$x['extra_price'],
        ], $configsMap[$pid] ?? []);
        if (empty($configs)) {
            $configs = [['label' => 'Tiêu chuẩn (Nguyên bản)', 'extraPrice' => 0]];
        }

        $gifts = array_map(static fn($x) => $x['gift_text'], $giftsMap[$pid] ?? []);
        $specs = [];
        foreach ($specsMap[$pid] ?? [] as $sp) {
            $specs[$sp['spec_key']] = $sp['spec_value'];
        }
        $components = array_map(static fn($x) => $x['component_tag'], $compMap[$pid] ?? []);
        $rateInfo = $ratingMap[$pid] ?? ['rating' => 0, 'reviewCount' => 0];

        $result[] = [
            'id' => $pid,
            'sku' => $row['sku'],
            'name' => $row['name'],
            'brand' => $row['brand'],
            'category' => $row['category_id'],
            'subCategory' => $row['subcategory_id'] ?? '',
            'components' => $components,
            'badge' => (string)$row['badge'],
            'flashSale' => (bool)$row['flash_sale'],
            'price' => (int)$row['price'],
            'oldPrice' => (int)$row['old_price'],
            'costPrice' => (int)$row['cost_price'],
            'stock' => max(0, (int)$row['stock']),
            'rating' => $rateInfo['rating'],
            'reviewCount' => $rateInfo['reviewCount'],
            'specsSummary' => (string)$row['specs_summary'],
            'images' => $images,
            'avatarIndex' => $avatarIdx,
            'configs' => $configs,
            'gifts' => $gifts,
            'specs' => (object)$specs,
            'description' => (string)($row['description'] ?? ''),
            'createdAt' => toIsoUtc($row['created_at'] ?? null),
            'updatedAt' => toIsoUtc($row['updated_at'] ?? null),
        ];
    }

    return $result;
}

function getProductAvatarUrl(array $product): string
{
    $images = $product['images'] ?? [];
    if (empty($images)) {
        return 'assets/logo.png';
    }
    $idx = (int)($product['avatarIndex'] ?? 0);
    return $images[$idx] ?? $images[0];
}

function upsertProductRecord(PDO $db, array $input, ?string $existingId = null): array
{
    $existing = null;
    if ($existingId !== null) {
        $found = fetchProductsHydrated($db, $existingId);
        if (empty($found)) {
            return ['ok' => false, 'error' => 'Không tìm thấy sản phẩm.', 'status' => 404];
        }
        $existing = $found[0];
    }

    $name = trim((string)($input['name'] ?? ($existing['name'] ?? '')));
    if ($name === '') {
        return ['ok' => false, 'error' => 'Vui lòng nhập tên sản phẩm.', 'status' => 400];
    }

    $isNew = $existing === null;
    if ($isNew) {
        $requestedId = trim((string)($input['id'] ?? ''));
        if ($requestedId !== '') {
            $id = $requestedId;
        } else {
            $existingIds = $db->query('SELECT id FROM products')->fetchAll(PDO::FETCH_COLUMN);
            $nextNum = count($existingIds) + 1;
            while (in_array('SP' . str_pad((string)$nextNum, 2, '0', STR_PAD_LEFT), $existingIds, true)) {
                $nextNum++;
            }
            $id = 'SP' . str_pad((string)$nextNum, 2, '0', STR_PAD_LEFT);
        }
    } else {
        $id = $existing['id'];
    }

    $sku = trim((string)($input['sku'] ?? ($existing['sku'] ?? ('TZ-2026-' . $id))));
    $brand = trim((string)($input['brand'] ?? ($existing['brand'] ?? 'T-ZONE')));
    $catPair = resolveCategoryPair(
        $db,
        (string)($input['category'] ?? ($existing['category'] ?? 'laptop')),
        (string)($input['subCategory'] ?? ($existing['subCategory'] ?? ''))
    );

    $price = max(0, (int)round((float)($input['price'] ?? ($existing['price'] ?? 0))));
    $oldPrice = max(0, (int)round((float)($input['oldPrice'] ?? ($existing['oldPrice'] ?? 0))));
    $costPrice = array_key_exists('costPrice', $input)
        ? max(0, (int)round((float)$input['costPrice']))
        : ($existing ? (int)$existing['costPrice'] : (int)round($price * 0.85));
    if ($costPrice === 0 && $price > 0 && !array_key_exists('costPrice', $input)) {
        $costPrice = (int)round($price * 0.85);
    }

    $stock = max(0, (int)($input['stock'] ?? ($existing['stock'] ?? 0)));
    $badge = (string)($input['badge'] ?? ($existing['badge'] ?? 'new'));
    $flashSale = array_key_exists('flashSale', $input) ? (bool)$input['flashSale'] : (bool)($existing['flashSale'] ?? false);
    $specsSummary = trim((string)($input['specsSummary'] ?? ($existing['specsSummary'] ?? 'Chính hãng T-ZONE • Bảo hành 24 tháng')));
    $description = array_key_exists('description', $input)
        ? (string)$input['description']
        : ($existing ? (string)$existing['description'] : '<p>' . htmlspecialchars($name, ENT_QUOTES, 'UTF-8') . ' chính hãng phân phối bởi T-ZONE.</p>');

    $rawImages = isset($input['images']) && is_array($input['images']) && count($input['images']) > 0
        ? $input['images']
        : ($existing ? $existing['images'] : ['assets/logo.png']);
    $images = [];
    try {
        foreach ($rawImages as $img) {
            $saved = saveBase64ImageIfNeeded((string)$img);
            if ($saved !== '') {
                $images[] = $saved;
            }
        }
    } catch (InvalidArgumentException $e) {
        return ['ok' => false, 'error' => $e->getMessage(), 'status' => 400];
    }
    if (empty($images)) {
        $images = ['assets/logo.png'];
    }
    $avatarIndex = max(0, min((int)($input['avatarIndex'] ?? ($existing['avatarIndex'] ?? 0)), count($images) - 1));

    $configs = isset($input['configs']) && is_array($input['configs']) && count($input['configs']) > 0
        ? $input['configs']
        : ($existing ? $existing['configs'] : [['label' => 'Tiêu chuẩn (Nguyên bản)', 'extraPrice' => 0]]);
    $gifts = isset($input['gifts']) && is_array($input['gifts'])
        ? $input['gifts']
        : ($existing ? $existing['gifts'] : ['Bảo hành chính hãng 24 tháng tại T-ZONE', 'Miễn phí giao hàng toàn quốc']);
    $specs = isset($input['specs']) && (is_array($input['specs']) || is_object($input['specs']))
        ? (array)$input['specs']
        : ($existing ? (array)$existing['specs'] : ['Bảo hành' => '24 tháng chính hãng', 'Tình trạng' => 'Mới 100% Fullbox']);
    $components = isset($input['components']) && is_array($input['components'])
        ? $input['components']
        : ($existing ? $existing['components'] : []);

    $now = nowUtcSql();

    $db->beginTransaction();
    try {
        if ($isNew) {
            $stmt = $db->prepare('INSERT INTO products (id, sku, name, brand, category_id, subcategory_id, badge, flash_sale, price, old_price, cost_price, stock, specs_summary, avatar_index, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $stmt->execute([
                $id, $sku, $name, $brand, $catPair['category'],
                $catPair['subCategory'] !== '' ? $catPair['subCategory'] : null,
                $badge, $flashSale ? 1 : 0, $price, $oldPrice, $costPrice, $stock,
                $specsSummary, $avatarIndex, $description, $now, $now,
            ]);
        } else {
            $stmt = $db->prepare('UPDATE products SET sku=?, name=?, brand=?, category_id=?, subcategory_id=?, badge=?, flash_sale=?, price=?, old_price=?, cost_price=?, stock=?, specs_summary=?, avatar_index=?, description=?, updated_at=? WHERE id=?');
            $stmt->execute([
                $sku, $name, $brand, $catPair['category'],
                $catPair['subCategory'] !== '' ? $catPair['subCategory'] : null,
                $badge, $flashSale ? 1 : 0, $price, $oldPrice, $costPrice, $stock,
                $specsSummary, $avatarIndex, $description, $now, $id,
            ]);
            foreach (['product_images', 'product_configs', 'product_gifts', 'product_specs', 'product_components'] as $tbl) {
                $del = $db->prepare("DELETE FROM {$tbl} WHERE product_id = ?");
                $del->execute([$id]);
            }
        }

        $imgStmt = $db->prepare('INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)');
        foreach (array_values($images) as $idx => $url) {
            $imgStmt->execute([$id, $url, $idx]);
        }

        $cfgStmt = $db->prepare('INSERT INTO product_configs (product_id, label, extra_price, sort_order) VALUES (?, ?, ?, ?)');
        foreach (array_values($configs) as $idx => $cfg) {
            $cArr = (array)$cfg;
            $cLabel = trim((string)($cArr['label'] ?? 'Tiêu chuẩn'));
            if ($cLabel !== '') {
                $cfgStmt->execute([$id, $cLabel, (int)($cArr['extraPrice'] ?? 0), $idx]);
            }
        }

        $giftStmt = $db->prepare('INSERT INTO product_gifts (product_id, gift_text, sort_order) VALUES (?, ?, ?)');
        foreach (array_values($gifts) as $idx => $gText) {
            $gt = trim((string)$gText);
            if ($gt !== '') {
                $giftStmt->execute([$id, $gt, $idx]);
            }
        }

        $specStmt = $db->prepare('INSERT INTO product_specs (product_id, spec_key, spec_value, sort_order) VALUES (?, ?, ?, ?)');
        $sIdx = 0;
        foreach ($specs as $k => $v) {
            $sk = trim((string)$k);
            $sv = trim((string)$v);
            if ($sk !== '' && $sv !== '') {
                $specStmt->execute([$id, $sk, $sv, $sIdx++]);
            }
        }

        $compStmt = $db->prepare('INSERT IGNORE INTO product_components (product_id, component_tag) VALUES (?, ?)');
        foreach ($components as $tag) {
            $ct = trim((string)$tag);
            if ($ct !== '') {
                $compStmt->execute([$id, $ct]);
            }
        }

        $db->commit();
    } catch (Throwable $e) {
        $db->rollBack();
        $msg = strpos($e->getMessage(), 'Duplicate') !== false
            ? 'Mã SKU "' . $sku . '" đã tồn tại trên hệ thống.'
            : 'Lỗi lưu sản phẩm: ' . $e->getMessage();
        return ['ok' => false, 'error' => $msg, 'status' => 400];
    }

    $saved = fetchProductsHydrated($db, $id);
    return ['ok' => true, 'product' => $saved[0] ?? null];
}

function fetchVouchersList(PDO $db): array
{
    $rows = $db->query('SELECT * FROM vouchers WHERE is_active = 1 ORDER BY min_order ASC')->fetchAll();
    return array_map(static fn($v) => [
        'code' => $v['code'],
        'title' => $v['title'],
        'type' => $v['type'],
        'value' => (int)$v['value'],
        'minOrder' => (int)$v['min_order'],
        'maxDiscount' => (int)$v['max_discount'],
    ], $rows);
}

function validateVoucherLogic(PDO $db, string $code, float $subtotal, float $shippingFee): array
{
    $cleanCode = strtoupper(trim($code));
    if ($cleanCode === '') {
        return ['ok' => false, 'error' => 'Vui lòng nhập mã giảm giá.'];
    }
    $stmt = $db->prepare('SELECT * FROM vouchers WHERE code = ? AND is_active = 1 LIMIT 1');
    $stmt->execute([$cleanCode]);
    $v = $stmt->fetch();
    if (!$v) {
        return ['ok' => false, 'error' => 'Mã giảm giá không tồn tại hoặc đã hết hạn.'];
    }

    $minOrder = (int)$v['min_order'];
    if ($subtotal < $minOrder) {
        return [
            'ok' => false,
            'error' => 'Mã ' . $v['code'] . ' áp dụng cho đơn từ ' . number_format($minOrder, 0, ',', '.') . '₫.',
        ];
    }

    $discount = 0;
    if ($v['type'] === 'fixed') {
        $discount = (int)min($subtotal, (int)$v['value']);
    } elseif ($v['type'] === 'percent') {
        $discount = (int)min((int)$v['max_discount'], round($subtotal * ((int)$v['value'] / 100)));
    } elseif ($v['type'] === 'shipping') {
        if ($shippingFee <= 0) {
            return [
                'ok' => false,
                'error' => 'Đơn hàng từ 5.000.000₫ đã được miễn phí vận chuyển mặc định.',
            ];
        }
        $discount = (int)min($shippingFee, (int)$v['value']);
    }

    return [
        'ok' => true,
        'voucher' => [
            'code' => $v['code'],
            'title' => $v['title'],
            'type' => $v['type'],
            'value' => (int)$v['value'],
            'minOrder' => $minOrder,
            'maxDiscount' => (int)$v['max_discount'],
        ],
        'discountAmount' => $discount,
    ];
}

function fetchSiteSettingsFormatted(PDO $db): array
{
    $defaults = getDefaultSiteSettings();
    $row = $db->query('SELECT * FROM site_settings WHERE id = 1 LIMIT 1')->fetch();
    if (!$row) {
        return $defaults;
    }
    $mapped = [
        'siteName' => $row['site_name'],
        'siteTitleSuffix' => $row['site_title_suffix'],
        'logoUrl' => $row['logo_url'],
        'footerDesc' => $row['footer_desc'],
        'address' => $row['address'],
        'phone' => $row['phone'],
        'email' => $row['email'],
        'workingHours' => $row['working_hours'],
        'heroBannerUrl' => $row['hero_banner_url'],
        'heroTag' => $row['hero_tag'],
        'heroTitle' => $row['hero_title'],
        'heroDesc' => $row['hero_desc'],
        'promoBanner1Url' => $row['promo_banner1_url'],
        'promoTitle1' => $row['promo_title1'],
        'promoDesc1' => $row['promo_desc1'],
        'promoBanner2Url' => $row['promo_banner2_url'],
        'promoTitle2' => $row['promo_title2'],
        'promoDesc2' => $row['promo_desc2'],
        'bankCode' => $row['bank_code'],
        'bankName' => $row['bank_name'],
        'bankBin' => $row['bank_bin'],
        'accountNumber' => $row['account_number'],
        'accountName' => $row['account_name'],
        'updatedAt' => toIsoUtc($row['updated_at'] ?? null),
    ];
    foreach ($defaults as $k => $v) {
        if (empty($mapped[$k])) {
            $mapped[$k] = $v;
        }
    }
    return $mapped;
}

function saveSiteSettingsRow(PDO $db, array $settings): void
{
    $sql = 'INSERT INTO site_settings (
        id, site_name, site_title_suffix, logo_url, footer_desc, address, phone, email, working_hours,
        hero_banner_url, hero_tag, hero_title, hero_desc,
        promo_banner1_url, promo_title1, promo_desc1,
        promo_banner2_url, promo_title2, promo_desc2,
        bank_code, bank_name, bank_bin, account_number, account_name, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
        site_name=VALUES(site_name), site_title_suffix=VALUES(site_title_suffix), logo_url=VALUES(logo_url),
        footer_desc=VALUES(footer_desc), address=VALUES(address), phone=VALUES(phone), email=VALUES(email),
        working_hours=VALUES(working_hours), hero_banner_url=VALUES(hero_banner_url), hero_tag=VALUES(hero_tag),
        hero_title=VALUES(hero_title), hero_desc=VALUES(hero_desc), promo_banner1_url=VALUES(promo_banner1_url),
        promo_title1=VALUES(promo_title1), promo_desc1=VALUES(promo_desc1), promo_banner2_url=VALUES(promo_banner2_url),
        promo_title2=VALUES(promo_title2), promo_desc2=VALUES(promo_desc2), bank_code=VALUES(bank_code),
        bank_name=VALUES(bank_name), bank_bin=VALUES(bank_bin), account_number=VALUES(account_number),
        account_name=VALUES(account_name), updated_at=VALUES(updated_at)';

    $stmt = $db->prepare($sql);
    $stmt->execute([
        $settings['siteName'], $settings['siteTitleSuffix'], $settings['logoUrl'], $settings['footerDesc'],
        $settings['address'], $settings['phone'], $settings['email'], $settings['workingHours'],
        $settings['heroBannerUrl'], $settings['heroTag'], $settings['heroTitle'], $settings['heroDesc'],
        $settings['promoBanner1Url'], $settings['promoTitle1'], $settings['promoDesc1'],
        $settings['promoBanner2Url'], $settings['promoTitle2'], $settings['promoDesc2'],
        $settings['bankCode'], $settings['bankName'], $settings['bankBin'], $settings['accountNumber'],
        $settings['accountName'], nowUtcSql(),
    ]);
}

function fetchReviewsFormatted(PDO $db, ?string $productId = null): array
{
    if ($productId !== null) {
        $stmt = $db->prepare("SELECT * FROM reviews WHERE type = 'product' AND product_id = ? ORDER BY created_at DESC");
        $stmt->execute([$productId]);
        $rows = $stmt->fetchAll();
    } else {
        $rows = $db->query('SELECT * FROM reviews ORDER BY created_at DESC')->fetchAll();
    }
    return array_map(static fn($r) => [
        'id' => $r['id'],
        'type' => $r['type'],
        'productId' => $r['product_id'],
        'productName' => $r['product_name'],
        'userId' => $r['user_id'],
        'userName' => $r['user_name'],
        'userEmail' => $r['user_email'],
        'orderId' => $r['order_id'],
        'verifiedPurchase' => (bool)$r['verified_purchase'],
        'rating' => (int)$r['rating'],
        'comment' => $r['comment'],
        'createdAt' => toIsoUtc($r['created_at']),
        'updatedAt' => toIsoUtc($r['updated_at'] ?? null),
    ], $rows);
}

function fetchOrdersHydrated(PDO $db, ?string $userId = null, ?string $orderId = null): array
{
    if ($orderId !== null) {
        $stmt = $db->prepare('SELECT * FROM orders WHERE id = ? LIMIT 1');
        $stmt->execute([$orderId]);
        $rows = $stmt->fetchAll();
    } elseif ($userId !== null) {
        $stmt = $db->prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC');
        $stmt->execute([$userId]);
        $rows = $stmt->fetchAll();
    } else {
        $rows = $db->query('SELECT * FROM orders ORDER BY created_at DESC')->fetchAll();
    }

    if (empty($rows)) {
        return [];
    }

    $ids = array_column($rows, 'id');
    $placeholders = implode(',', array_fill(0, count($ids), '?'));
    $itemStmt = $db->prepare("SELECT * FROM order_items WHERE order_id IN ($placeholders) ORDER BY id ASC");
    $itemStmt->execute($ids);
    $itemsByOrder = [];
    foreach ($itemStmt->fetchAll() as $it) {
        $itemsByOrder[$it['order_id']][] = [
            'productId' => $it['product_id'],
            'sku' => $it['sku'],
            'productName' => $it['product_name'],
            'configLabel' => $it['config_label'],
            'unitPrice' => (int)$it['unit_price'],
            'costPrice' => (int)$it['cost_price'],
            'qty' => (int)$it['qty'],
            'image' => $it['image'] ?: 'assets/logo.png',
        ];
    }

    $result = [];
    foreach ($rows as $o) {
        $payStatus = $o['payment_status'];
        if (!$payStatus) {
            if ($o['status'] === 'completed') {
                $payStatus = 'paid';
            } elseif ($o['payment_method'] === 'QR') {
                $payStatus = $o['status'] === 'cancelled' ? 'awaiting_payment' : 'paid';
            } elseif ($o['payment_method'] === 'COD') {
                $payStatus = 'unpaid';
            } else {
                $payStatus = 'paid';
            }
        }

        $result[] = [
            'id' => $o['id'],
            'userId' => $o['user_id'],
            'accessToken' => $o['access_token'] ?? null,
            'customerName' => $o['customer_name'],
            'customerPhone' => $o['customer_phone'],
            'customerEmail' => $o['customer_email'],
            'shippingAddress' => $o['shipping_address'],
            'note' => $o['note'] ?? '',
            'paymentMethod' => $o['payment_method'],
            'paymentStatus' => $payStatus,
            'paymentConfirmedAt' => toIsoUtc($o['payment_confirmed_at'] ?? null),
            'paymentVerifiedAt' => toIsoUtc($o['payment_verified_at'] ?? null),
            'paymentVerifiedBy' => $o['payment_verified_by'] ?? null,
            'voucherCode' => $o['voucher_code'] ?? '',
            'discountAmount' => (int)$o['discount_amount'],
            'shippingFee' => (int)$o['shipping_fee'],
            'subtotal' => (int)$o['subtotal'],
            'totalAmount' => (int)$o['total_amount'],
            'status' => $o['status'],
            'createdAt' => toIsoUtc($o['created_at']),
            'updatedAt' => toIsoUtc($o['updated_at'] ?? null),
            'items' => $itemsByOrder[$o['id']] ?? [],
        ];
    }

    return $result;
}

function claimGuestSessionOrdersToUser(PDO $db, string $userId): void
{
    if ($userId === '' || empty($_SESSION['guest_order_ids']) || !is_array($_SESSION['guest_order_ids'])) {
        return;
    }

    $orderIds = array_values(array_unique(array_filter(array_map('strval', $_SESSION['guest_order_ids']))));
    if (empty($orderIds)) {
        unset($_SESSION['guest_order_ids']);
        return;
    }

    $ph = implode(',', array_fill(0, count($orderIds), '?'));
    $stmt = $db->prepare("UPDATE orders SET user_id = ? WHERE user_id IS NULL AND id IN ($ph)");
    $stmt->execute(array_merge([$userId], $orderIds));
    unset($_SESSION['guest_order_ids']);
}

function getCartOwnerScope(string $cartToken, ?string $userId = null): array
{
    if ($userId !== null && $userId !== '') {
        return [
            'where' => 'user_id = ?',
            'params' => [$userId],
            'storageToken' => 'user:' . $userId,
            'userId' => $userId,
        ];
    }

    return [
        'where' => 'cart_token = ? AND user_id IS NULL',
        'params' => [$cartToken],
        'storageToken' => $cartToken,
        'userId' => null,
    ];
}

function mergeGuestCartToUser(PDO $db, string $guestToken, string $userId): void
{
    if ($userId === '') {
        return;
    }

    $userCartToken = 'user:' . $userId;
    $ownTx = !$db->inTransaction();
    if ($ownTx) {
        $db->beginTransaction();
    }

    try {
        $stmt = $db->prepare(
            'SELECT id, cart_token, user_id, product_id, config_label, qty '
            . 'FROM cart_items '
            . 'WHERE user_id = ? OR (cart_token = ? AND user_id IS NULL) '
            . 'ORDER BY CASE WHEN user_id = ? THEN 0 ELSE 1 END, id ASC '
            . 'FOR UPDATE'
        );
        $stmt->execute([$userId, $guestToken, $userId]);
        $rows = $stmt->fetchAll();

        if (empty($rows)) {
            if ($ownTx) {
                $db->commit();
            }
            return;
        }

        $needsRewrite = false;
        $seenKeys = [];
        foreach ($rows as $row) {
            $k = $row['product_id'] . "\0" . mb_substr((string)$row['config_label'], 0, 80, 'UTF-8');
            if ($row['user_id'] !== $userId || $row['cart_token'] !== $userCartToken || isset($seenKeys[$k])) {
                $needsRewrite = true;
                break;
            }
            $seenKeys[$k] = true;
        }

        if (!$needsRewrite) {
            if ($ownTx) {
                $db->commit();
            }
            return;
        }

        $stockByProd = [];
        $prodIds = array_values(array_unique(array_map(static function (array $r): string {
            return (string)$r['product_id'];
        }, $rows)));
        if (!empty($prodIds)) {
            $ph = implode(',', array_fill(0, count($prodIds), '?'));
            $pStmt = $db->prepare("SELECT id, stock FROM products WHERE id IN ($ph)");
            $pStmt->execute($prodIds);
            foreach ($pStmt->fetchAll() as $pRow) {
                $stockByProd[$pRow['id']] = (int)$pRow['stock'];
            }
        }

        $merged = [];
        $allocatedByProd = [];
        $rowIds = [];
        foreach ($rows as $row) {
            $rowIds[] = (int)$row['id'];
            $pid = (string)$row['product_id'];
            if (!isset($stockByProd[$pid])) {
                continue;
            }
            $cfgLabel = (string)$row['config_label'];
            $key = $pid . "\0" . mb_substr($cfgLabel, 0, 80, 'UTF-8');
            $qty = max(1, (int)$row['qty']);
            $stock = $stockByProd[$pid];

            if ($stock > 0) {
                $already = $allocatedByProd[$pid] ?? 0;
                $canTake = max(0, $stock - $already);
                $take = min($qty, $canTake);
                if ($take <= 0) {
                    continue;
                }
                $allocatedByProd[$pid] = $already + $take;
                $merged[$key] = [
                    'product_id' => $pid,
                    'config_label' => $cfgLabel,
                    'qty' => ($merged[$key]['qty'] ?? 0) + $take,
                ];
            } else {
                // Giữ nguyên trạng thái hết hàng để người dùng thấy cảnh báo trong giỏ
                if (!isset($merged[$key])) {
                    $merged[$key] = [
                        'product_id' => $pid,
                        'config_label' => $cfgLabel,
                        'qty' => $qty,
                    ];
                }
            }
        }

        if (!empty($rowIds)) {
            $delPh = implode(',', array_fill(0, count($rowIds), '?'));
            $delStmt = $db->prepare("DELETE FROM cart_items WHERE id IN ($delPh)");
            $delStmt->execute($rowIds);
        }

        if (!empty($merged)) {
            $now = nowUtcSql();
            $insStmt = $db->prepare(
                'INSERT INTO cart_items (cart_token, user_id, product_id, config_label, qty, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
            );
            foreach ($merged as $item) {
                $insStmt->execute([
                    $userCartToken,
                    $userId,
                    $item['product_id'],
                    $item['config_label'],
                    $item['qty'],
                    $now,
                ]);
            }
        }

        if ($ownTx) {
            $db->commit();
        }
    } catch (Throwable $e) {
        if ($ownTx && $db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
}

function clearCartItems(PDO $db, string $cartToken, ?string $userId = null): void
{
    $scope = getCartOwnerScope($cartToken, $userId);
    $del = $db->prepare('DELETE FROM cart_items WHERE ' . $scope['where']);
    $del->execute($scope['params']);
}

function computeCartDetailed(PDO $db, string $cartToken, ?string $userId = null): array
{
    $scope = getCartOwnerScope($cartToken, $userId);
    $stmt = $db->prepare('SELECT * FROM cart_items WHERE ' . $scope['where'] . ' ORDER BY id ASC');
    $stmt->execute($scope['params']);
    $entries = $stmt->fetchAll();
    if (empty($entries)) {
        return ['raw' => [], 'detailed' => [], 'count' => 0];
    }

    $products = fetchProductsHydrated($db);
    $prodMap = [];
    foreach ($products as $p) {
        $prodMap[$p['id']] = $p;
    }

    $raw = [];
    $detailed = [];
    $allocatedByProd = [];
    $totalCount = 0;

    foreach ($entries as $entry) {
        $pid = $entry['product_id'];
        if (!isset($prodMap[$pid])) {
            continue;
        }
        $prod = $prodMap[$pid];
        $chosenCfg = $prod['configs'][0] ?? ['label' => $entry['config_label'] ?: 'Tiêu chuẩn', 'extraPrice' => 0];
        foreach ($prod['configs'] as $c) {
            if ($c['label'] === $entry['config_label']) {
                $chosenCfg = $c;
                break;
            }
        }

        $unitPrice = (int)$prod['price'] + (int)$chosenCfg['extraPrice'];
        $remaining = max(0, (int)$prod['stock'] - ($allocatedByProd[$pid] ?? 0));
        $outOfStock = $remaining <= 0;
        $requestedQty = max(1, (int)$entry['qty']);
        $qty = $outOfStock ? 0 : max(1, min($requestedQty, $remaining));
        $allocatedByProd[$pid] = ($allocatedByProd[$pid] ?? 0) + $qty;
        $totalCount += $qty;

        $key = $pid . '::' . $chosenCfg['label'];
        $raw[] = [
            'key' => $key,
            'productId' => $pid,
            'configLabel' => $chosenCfg['label'],
            'qty' => $requestedQty,
        ];
        $detailed[] = [
            'key' => $key,
            'productId' => $pid,
            'sku' => $prod['sku'],
            'name' => $prod['name'],
            'brand' => $prod['brand'],
            'image' => getProductAvatarUrl($prod),
            'configLabel' => $chosenCfg['label'],
            'unitPrice' => $unitPrice,
            'costPrice' => (int)$prod['costPrice'],
            'qty' => $qty,
            'requestedQty' => $requestedQty,
            'stock' => (int)$prod['stock'],
            'lineTotal' => $outOfStock ? 0 : $unitPrice * $qty,
            'outOfStock' => $outOfStock,
        ];
    }

    return ['raw' => $raw, 'detailed' => $detailed, 'count' => $totalCount];
}

function computeInventorySummary(array $products): array
{
    $totalUnits = 0;
    $outOfStock = 0;
    $lowStock = 0;
    $totalInventoryValue = 0;

    foreach ($products as $p) {
        $stock = (int)$p['stock'];
        $totalUnits += $stock;
        $totalInventoryValue += $stock * (int)$p['costPrice'];
        if ($stock === 0) {
            $outOfStock++;
        } elseif ($stock <= 5) {
            $lowStock++;
        }
    }

    return [
        'totalSKUs' => count($products),
        'totalUnits' => $totalUnits,
        'outOfStock' => $outOfStock,
        'lowStock' => $lowStock,
        'totalInventoryValue' => $totalInventoryValue,
    ];
}

function computeAdminAnalytics(PDO $db, int $targetYear): array
{
    $orders = fetchOrdersHydrated($db);
    $products = fetchProductsHydrated($db);
    $prodMap = [];
    foreach ($products as $p) {
        $prodMap[$p['id']] = $p;
    }

    $monthlyStats = [];
    for ($m = 1; $m <= 12; $m++) {
        $monthlyStats[] = [
            'month' => $m,
            'label' => 'T' . $m,
            'revenue' => 0,
            'profit' => 0,
            'orders' => 0,
            'itemsSold' => 0,
        ];
    }

    $totalRevenue = 0;
    $totalProfit = 0;
    $activeOrdersCount = 0;
    $pendingOrdersCount = 0;
    $awaitingPaymentCount = 0;
    $totalItemsSold = 0;
    $soldByProduct = [];

    foreach ($orders as $order) {
        if ($order['status'] === 'pending') {
            $pendingOrdersCount++;
        }
        if ($order['status'] === 'cancelled') {
            continue;
        }
        $isConfirmed = $order['paymentStatus'] === 'paid' ||
            $order['status'] === 'shipping' ||
            $order['status'] === 'completed';
        if (!$isConfirmed) {
            $awaitingPaymentCount++;
            continue;
        }

        $activeOrdersCount++;
        $orderRev = (int)$order['totalAmount'];
        $orderCost = 0;
        foreach ($order['items'] as $it) {
            $cp = (int)$it['costPrice'] > 0 ? (int)$it['costPrice'] : (int)round((int)$it['unitPrice'] * 0.85);
            $orderCost += $cp * max(1, (int)$it['qty']);
        }
        $shippingDiscount = $order['voucherCode'] === 'FREESHIP'
            ? min((int)$order['shippingFee'], (int)$order['discountAmount'])
            : 0;
        $productDiscount = max(0, (int)$order['discountAmount'] - $shippingDiscount);
        $baseRev = (int)$order['subtotal'] > 0 ? (int)$order['subtotal'] : $orderRev;
        $orderProfit = max(0, $baseRev - $productDiscount - $orderCost);

        $totalRevenue += $orderRev;
        $totalProfit += $orderProfit;

        $dt = null;
        try {
            $dt = new DateTimeImmutable((string)$order['createdAt']);
        } catch (Throwable $e) {
            $dt = null;
        }
        $monthIdx = ($dt && (int)$dt->format('Y') === $targetYear) ? ((int)$dt->format('n') - 1) : -1;
        $orderItemsCount = 0;

        foreach ($order['items'] as $it) {
            $qty = max(1, (int)$it['qty']);
            $orderItemsCount += $qty;
            $totalItemsSold += $qty;

            $lineRev = (int)$it['unitPrice'] * $qty;
            $unitCost = (int)$it['costPrice'] > 0 ? (int)$it['costPrice'] : (int)round((int)$it['unitPrice'] * 0.85);
            $lineProfit = max(0, $lineRev - $unitCost * $qty);
            $pid = $it['productId'];

            if (!isset($soldByProduct[$pid])) {
                $live = $prodMap[$pid] ?? null;
                $soldByProduct[$pid] = [
                    'productId' => $pid,
                    'sku' => $live ? $live['sku'] : $it['sku'],
                    'name' => $live ? $live['name'] : $it['productName'],
                    'image' => $live ? getProductAvatarUrl($live) : ($it['image'] ?: 'assets/logo.png'),
                    'category' => $live ? $live['category'] : '',
                    'currentStock' => $live ? (int)$live['stock'] : 0,
                    'qtySold' => 0,
                    'revenue' => 0,
                    'profit' => 0,
                    'lastSoldAt' => $order['createdAt'],
                ];
            }
            $soldByProduct[$pid]['qtySold'] += $qty;
            $soldByProduct[$pid]['revenue'] += $lineRev;
            $soldByProduct[$pid]['profit'] += $lineProfit;
            if (strtotime((string)$order['createdAt']) > strtotime((string)$soldByProduct[$pid]['lastSoldAt'])) {
                $soldByProduct[$pid]['lastSoldAt'] = $order['createdAt'];
            }
        }

        if ($monthIdx >= 0 && isset($monthlyStats[$monthIdx])) {
            $monthlyStats[$monthIdx]['revenue'] += $orderRev;
            $monthlyStats[$monthIdx]['profit'] += $orderProfit;
            $monthlyStats[$monthIdx]['orders'] += 1;
            $monthlyStats[$monthIdx]['itemsSold'] += $orderItemsCount;
        }
    }

    $soldProducts = array_values($soldByProduct);
    usort($soldProducts, static fn($a, $b) => $b['revenue'] <=> $a['revenue']);

    return [
        'chartYear' => $targetYear,
        'totalRevenue' => $totalRevenue,
        'totalProfit' => $totalProfit,
        'activeOrdersCount' => $activeOrdersCount,
        'pendingOrdersCount' => $pendingOrdersCount,
        'awaitingPaymentCount' => $awaitingPaymentCount,
        'totalItemsSold' => $totalItemsSold,
        'monthlyStats' => $monthlyStats,
        'soldProducts' => $soldProducts,
        'inventory' => computeInventorySummary($products),
    ];
}
