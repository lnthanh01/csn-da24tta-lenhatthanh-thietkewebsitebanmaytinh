/* ==========================================================================
   T-ZONE - UNIFIED STORE, CRYPTO AUTH, INVENTORY, CART & REVIEWS ENGINE
   Hoạt động đồng bộ trên localStorage cho toàn bộ các trang (hỗ trợ cả file:// và http://)
   ========================================================================== */

(function (global) {
    'use strict';

    const STORAGE_KEYS = {
        PRODUCTS: 'techzone_products_v1',
        USERS: 'techzone_users_v1',
        SESSION: 'techzone_session_v1',
        CART: 'techzone_cart_v1',
        ORDERS: 'techzone_orders_v1',
        REVIEWS: 'techzone_reviews_v1',
        CONTACTS: 'techzone_contacts_v1',
        CATALOG_VER: 'techzone_catalog_ver_v2',
        SETTINGS: 'techzone_site_settings_v1'
    };

    const VIETQR_BANKS = [
        { code: 'ACB', bin: '970416', name: 'Ngân hàng TMCP Á Châu (ACB)' },
        { code: 'VCB', bin: '970436', name: 'Ngân hàng Ngoại thương Việt Nam (Vietcombank)' },
        { code: 'TCB', bin: '970407', name: 'Ngân hàng Kỹ thương Việt Nam (Techcombank)' },
        { code: 'MB', bin: '970422', name: 'Ngân hàng Quân đội (MBBank)' },
        { code: 'BIDV', bin: '970418', name: 'Ngân hàng Đầu tư và Phát triển (BIDV)' },
        { code: 'ICB', bin: '970415', name: 'Ngân hàng Công thương Việt Nam (VietinBank)' },
        { code: 'VPB', bin: '970432', name: 'Ngân hàng Việt Nam Thịnh Vượng (VPBank)' },
        { code: 'TPB', bin: '970423', name: 'Ngân hàng Tiên Phong (TPBank)' },
        { code: 'STB', bin: '970403', name: 'Ngân hàng Sài Gòn Thương Tín (Sacombank)' },
        { code: 'VIB', bin: '970441', name: 'Ngân hàng Quốc tế Việt Nam (VIB)' },
        { code: 'SHB', bin: '970443', name: 'Ngân hàng Sài Gòn - Hà Nội (SHB)' },
        { code: 'OCB', bin: '970448', name: 'Ngân hàng Phương Đông (OCB)' },
        { code: 'MSB', bin: '970426', name: 'Ngân hàng Hàng hải Việt Nam (MSB)' },
        { code: 'HDB', bin: '970437', name: 'Ngân hàng Phát triển TP.HCM (HDBank)' },
        { code: 'VBA', bin: '970405', name: 'Ngân hàng Nông nghiệp & PTNT (Agribank)' }
    ];

    const DEFAULT_SITE_SETTINGS = {
        siteName: 'T-ZONE',
        siteTitleSuffix: 'Siêu Thị Máy Tính & Laptop Gaming Hàng Đầu',
        logoUrl: 'assets/logo.png',
        footerDesc: 'T-ZONE - Hệ thống bán lẻ máy tính, laptop gaming, linh kiện điện tử và thiết bị công nghệ chính hãng hàng đầu Việt Nam. Cam kết dịch vụ tận tâm và hậu mãi vượt trội.',
        address: 'P5 Nguyễn Thiện Thành, Phường 5, TP. Trà Vinh',
        phone: '0369 418 837',
        email: 'lenhatthanh2k9@gmail.com',
        workingHours: '08:00 – 21:00 (Làm việc cả ngày lễ)',
        heroBannerUrl: 'assets/image/banners/banner-hero.jpg',
        heroTag: 'THẾ HỆ MỚI 2026',
        heroTitle: 'Đỉnh Cao Sức Mạnh PC & Laptop AI',
        heroDesc: 'Trang bị vi xử lý Intel Core Gen 14, AMD Ryzen Zen 4 và GPU NVIDIA GeForce RTX 40 Series. Trải nghiệm chiến game 4K mượt mà vượt trội!',
        promoBanner1Url: 'assets/image/banners/banner-promo1.jpg',
        promoTitle1: 'Laptop Gaming Giảm Sốc',
        promoDesc1: 'Tặng trọn bộ Balo Gaming + Chuột không dây cao cấp',
        promoBanner2Url: 'assets/image/banners/banner-promo2.jpg',
        promoTitle2: 'Build PC Chuyên Nghiệp',
        promoDesc2: 'Tặng ngay gói tản nhiệt nước AIO ARGB 360 trị giá 2.500.000₫',
        bankCode: 'ACB',
        bankName: 'Ngân hàng TMCP Á Châu (ACB)',
        bankBin: '970416',
        accountNumber: '27175251',
        accountName: 'LE NHAT THANH'
    };

    const memoryFallback = {};

    function readStorage(key, defaultValue) {
        try {
            const raw = global.localStorage ? global.localStorage.getItem(key) : memoryFallback[key];
            if (!raw) return cloneDeep(defaultValue);
            const parsed = JSON.parse(raw);
            return parsed !== null && parsed !== undefined ? parsed : cloneDeep(defaultValue);
        } catch (err) {
            return memoryFallback[key] ? JSON.parse(memoryFallback[key]) : cloneDeep(defaultValue);
        }
    }

    const syncChannel = (typeof global.BroadcastChannel === 'function')
        ? (function () { try { return new global.BroadcastChannel('techzone_sync_v1'); } catch (e) { return null; } })()
        : null;

    function writeStorage(key, value) {
        const serialized = JSON.stringify(value);
        memoryFallback[key] = serialized;
        try {
            if (global.localStorage) {
                global.localStorage.setItem(key, serialized);
            }
            if (syncChannel) {
                try { syncChannel.postMessage({ key: key, ts: Date.now() }); } catch (err) { /* ignore */ }
            }
            return { ok: true };
        } catch (err) {
            return { ok: false, error: 'Bộ nhớ trình duyệt đã đầy (hãy giảm bớt ảnh tải lên có dung lượng lớn).' };
        }
    }

    function cloneDeep(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    // ==================== PURE-JS SHA-256 & SALTED KEY DERIVATION ====================
    function utf8ToBytes(str) {
        if (typeof TextEncoder !== 'undefined') {
            return Array.from(new TextEncoder().encode(String(str)));
        }
        const utf8 = unescape(encodeURIComponent(String(str)));
        const bytes = [];
        for (let i = 0; i < utf8.length; i++) {
            bytes.push(utf8.charCodeAt(i));
        }
        return bytes;
    }

    const SHA256_K = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];

    function sha256Hex(input) {
        const bytes = utf8ToBytes(input);
        const bitLen = bytes.length * 8;
        bytes.push(0x80);
        while ((bytes.length % 64) !== 56) bytes.push(0);

        const hi = Math.floor(bitLen / 0x100000000);
        const lo = bitLen >>> 0;
        bytes.push((hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff);
        bytes.push((lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff);

        const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
        const rotr = function (n, x) { return (x >>> n) | (x << (32 - n)); };
        const w = new Array(64);

        for (let i = 0; i < bytes.length; i += 64) {
            for (let t = 0; t < 16; t++) {
                const j = i + t * 4;
                w[t] = (bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3];
            }
            for (let t = 16; t < 64; t++) {
                const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
                const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
                w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
            }

            let a = H[0], b = H[1], c = H[2], d = H[3];
            let e = H[4], f = H[5], g = H[6], h = H[7];

            for (let t = 0; t < 64; t++) {
                const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
                const ch = (e & f) ^ ((~e) & g);
                const temp1 = (h + S1 + ch + SHA256_K[t] + w[t]) | 0;
                const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
                const maj = (a & b) ^ (a & c) ^ (b & c);
                const temp2 = (S0 + maj) | 0;

                h = g; g = f; f = e; e = (d + temp1) | 0;
                d = c; c = b; b = a; a = (temp1 + temp2) | 0;
            }

            H[0] = (H[0] + a) | 0;
            H[1] = (H[1] + b) | 0;
            H[2] = (H[2] + c) | 0;
            H[3] = (H[3] + d) | 0;
            H[4] = (H[4] + e) | 0;
            H[5] = (H[5] + f) | 0;
            H[6] = (H[6] + g) | 0;
            H[7] = (H[7] + h) | 0;
        }

        return H.map(function (x) {
            return (x >>> 0).toString(16).padStart(8, '0');
        }).join('');
    }

    function generateSalt() {
        const bytes = new Uint8Array(16);
        if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
            global.crypto.getRandomValues(bytes);
        } else {
            for (let i = 0; i < 16; i++) {
                bytes[i] = Math.floor(Math.random() * 256);
            }
        }
        return Array.from(bytes).map(function (b) {
            return b.toString(16).padStart(2, '0');
        }).join('');
    }

    function hashPassword(password, salt) {
        let digest = sha256Hex(salt + ':' + String(password));
        for (let i = 0; i < 1000; i++) {
            digest = sha256Hex(digest + ':' + salt + ':' + i);
        }
        return digest;
    }

    function verifyPassword(password, salt, expectedHash) {
        if (!salt || !expectedHash) return false;
        const computed = hashPassword(password, salt);
        if (computed.length !== expectedHash.length) return false;
        let diff = 0;
        for (let i = 0; i < computed.length; i++) {
            diff |= computed.charCodeAt(i) ^ expectedHash.charCodeAt(i);
        }
        return diff === 0;
    }

    function generateTempPassword() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
        const prefix = 'TZ#';
        let body = '';
        for (let i = 0; i < 7; i++) {
            body += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return prefix + body;
    }

    function resolveProductCategory(category, subCategory) {
        const tree = typeof CATEGORY_TREE !== 'undefined' ? CATEGORY_TREE : [];
        const legacyMap = typeof LEGACY_CATEGORY_MAP !== 'undefined' ? LEGACY_CATEGORY_MAP : {};
        const rawCat = String(category || '').trim();
        const rawSub = String(subCategory || '').trim();

        for (let i = 0; i < tree.length; i++) {
            const parent = tree[i];
            if (parent.children && parent.children.some(function (c) { return c.id === rawCat; })) {
                return { category: parent.id, subCategory: rawCat };
            }
        }

        if (legacyMap[rawCat]) {
            const mapped = legacyMap[rawCat];
            const parent = tree.find(function (c) { return c.id === mapped.category; });
            const resolvedSub = rawSub || mapped.subCategory || (parent && parent.children[0] ? parent.children[0].id : '');
            return { category: mapped.category, subCategory: resolvedSub };
        }

        const validParent = tree.find(function (c) { return c.id === rawCat; });
        if (validParent) {
            const validChild = validParent.children.find(function (c) { return c.id === rawSub; });
            return {
                category: validParent.id,
                subCategory: validChild ? validChild.id : (validParent.children[0] ? validParent.children[0].id : '')
            };
        }

        const fallbackParent = tree[0];
        if (fallbackParent) {
            return {
                category: fallbackParent.id,
                subCategory: fallbackParent.children[0] ? fallbackParent.children[0].id : ''
            };
        }
        return { category: rawCat || 'laptop', subCategory: rawSub || 'laptop-gaming' };
    }

    function replaceLegacyBrandText(value) {
        if (typeof value !== 'string') return value;
        return value
            .replace(/@techzone\.vn/gi, '@t-zone.vn')
            .replace(/\bTECHZONE500\b/g, 'T-ZONE500')
            .replace(/\btechzone\b/gi, 'T-ZONE');
    }

    // ==================== INITIALIZATION ====================
    function ensureSeeded() {
        const seedProducts = typeof PRODUCTS_DATA !== 'undefined' ? PRODUCTS_DATA : [];
        const existingProducts = readStorage(STORAGE_KEYS.PRODUCTS, null);

        if (!existingProducts) {
            const initialProducts = seedProducts.map(function (p) {
                return Object.assign({ stock: 10, avatarIndex: 0, costPrice: Math.round((p.price || 0) * 0.85) }, cloneDeep(p));
            });
            writeStorage(STORAGE_KEYS.PRODUCTS, initialProducts);
            writeStorage(STORAGE_KEYS.CATALOG_VER, '4');
        } else if (readStorage(STORAGE_KEYS.CATALOG_VER, null) !== '4') {
            const seedById = {};
            seedProducts.forEach(function (sp) { seedById[sp.id] = sp; });

            const existingIds = {};
            const migrated = existingProducts.map(function (p) {
                existingIds[p.id] = true;
                const copy = cloneDeep(p);
                const seed = seedById[copy.id];
                const isLegacyCategory = (typeof LEGACY_CATEGORY_MAP !== 'undefined' && LEGACY_CATEGORY_MAP[copy.category]) ||
                    (copy.category === 'linh-kien' && !copy.subCategory);

                if (seed && (isLegacyCategory || !copy.subCategory)) {
                    copy.category = seed.category;
                    copy.subCategory = seed.subCategory;
                    if (Array.isArray(seed.components) && (!Array.isArray(copy.components) || copy.components.length === 0)) {
                        copy.components = cloneDeep(seed.components);
                    }
                } else {
                    const resolved = resolveProductCategory(copy.category, copy.subCategory);
                    copy.category = resolved.category;
                    copy.subCategory = resolved.subCategory;
                }

                copy.name = replaceLegacyBrandText(copy.name);
                copy.brand = replaceLegacyBrandText(copy.brand);
                copy.specsSummary = replaceLegacyBrandText(copy.specsSummary);
                copy.description = replaceLegacyBrandText(copy.description);
                if (Array.isArray(copy.highlights)) {
                    copy.highlights = copy.highlights.map(replaceLegacyBrandText);
                }
                return copy;
            });

            seedProducts.forEach(function (sp) {
                if (!existingIds[sp.id]) {
                    migrated.push(Object.assign({ stock: 10, avatarIndex: 0, costPrice: Math.round((sp.price || 0) * 0.85) }, cloneDeep(sp)));
                }
            });

            writeStorage(STORAGE_KEYS.PRODUCTS, migrated);

            const existingUsers = readStorage(STORAGE_KEYS.USERS, null);
            if (Array.isArray(existingUsers)) {
                writeStorage(STORAGE_KEYS.USERS, existingUsers.map(function (u) {
                    const nextUser = cloneDeep(u);
                    nextUser.fullName = replaceLegacyBrandText(nextUser.fullName);
                    nextUser.email = replaceLegacyBrandText(nextUser.email);
                    return nextUser;
                }));
            }

            const existingOrders = readStorage(STORAGE_KEYS.ORDERS, null);
            if (Array.isArray(existingOrders)) {
                writeStorage(STORAGE_KEYS.ORDERS, existingOrders.map(function (o) {
                    const nextOrder = cloneDeep(o);
                    nextOrder.customerEmail = replaceLegacyBrandText(nextOrder.customerEmail);
                    nextOrder.voucherCode = replaceLegacyBrandText(nextOrder.voucherCode);
                    if (Array.isArray(nextOrder.items)) {
                        nextOrder.items = nextOrder.items.map(function (it) {
                            const nextItem = cloneDeep(it);
                            nextItem.productName = replaceLegacyBrandText(nextItem.productName);
                            return nextItem;
                        });
                    }
                    return nextOrder;
                }));
            }

            const existingReviews = readStorage(STORAGE_KEYS.REVIEWS, null);
            if (Array.isArray(existingReviews)) {
                writeStorage(STORAGE_KEYS.REVIEWS, existingReviews.map(function (r) {
                    const nextReview = cloneDeep(r);
                    nextReview.productName = replaceLegacyBrandText(nextReview.productName);
                    nextReview.userEmail = replaceLegacyBrandText(nextReview.userEmail);
                    return nextReview;
                }));
            }

            writeStorage(STORAGE_KEYS.CATALOG_VER, '4');
        }
        if (!readStorage(STORAGE_KEYS.USERS, null)) {
            writeStorage(STORAGE_KEYS.USERS, typeof SEED_USERS !== 'undefined' ? SEED_USERS : []);
        }
        if (!readStorage(STORAGE_KEYS.ORDERS, null)) {
            writeStorage(STORAGE_KEYS.ORDERS, typeof SEED_ORDERS !== 'undefined' ? SEED_ORDERS : []);
        }
        if (!readStorage(STORAGE_KEYS.REVIEWS, null)) {
            writeStorage(STORAGE_KEYS.REVIEWS, []);
        }
        if (!readStorage(STORAGE_KEYS.CART, null)) {
            writeStorage(STORAGE_KEYS.CART, []);
        }
        if (!readStorage(STORAGE_KEYS.CONTACTS, null)) {
            writeStorage(STORAGE_KEYS.CONTACTS, []);
        }
    }

    // ==================== REVIEWS & RATING STATS ====================
    function getAllReviews() {
        ensureSeeded();
        return readStorage(STORAGE_KEYS.REVIEWS, []).slice().sort(function (a, b) {
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
    }

    function getProductReviews(productId) {
        return getAllReviews().filter(function (r) {
            return r.type === 'product' && r.productId === productId;
        });
    }

    function getProductRatingStats(productId) {
        const list = getProductReviews(productId);
        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        if (list.length === 0) {
            return { avgRating: 0, reviewCount: 0, distribution: distribution };
        }
        let total = 0;
        list.forEach(function (r) {
            const stars = Math.min(5, Math.max(1, Number(r.rating) || 5));
            total += stars;
            distribution[stars] = (distribution[stars] || 0) + 1;
        });
        return {
            avgRating: Math.round((total / list.length) * 10) / 10,
            reviewCount: list.length,
            distribution: distribution
        };
    }

    // ==================== PRODUCTS & INVENTORY ====================
    function normalizeProduct(p) {
        const item = cloneDeep(p);
        const catInfo = resolveProductCategory(item.category, item.subCategory);
        item.category = catInfo.category;
        item.subCategory = catInfo.subCategory;
        if (!Array.isArray(item.images) || item.images.length === 0) {
            item.images = ['assets/logo.png'];
        }
        const idx = parseInt(item.avatarIndex, 10);
        item.avatarIndex = (!isNaN(idx) && idx >= 0 && idx < item.images.length) ? idx : 0;
        item.stock = Math.max(0, parseInt(item.stock, 10) || 0);
        item.price = Math.max(0, Number(item.price) || 0);
        item.oldPrice = Math.max(0, Number(item.oldPrice) || 0);
        item.costPrice = Math.max(0, Number(item.costPrice) || Math.round(item.price * 0.85));

        const stats = getProductRatingStats(item.id);
        item.rating = stats.avgRating;
        item.reviewCount = stats.reviewCount;
        return item;
    }

    function getProducts() {
        ensureSeeded();
        const raw = readStorage(STORAGE_KEYS.PRODUCTS, []);
        return raw.map(normalizeProduct);
    }

    function getProductById(productId) {
        const all = getProducts();
        return all.find(function (p) { return p.id === productId; }) || null;
    }

    function getProductAvatar(product) {
        if (!product || !Array.isArray(product.images) || product.images.length === 0) {
            return 'assets/logo.png';
        }
        const idx = parseInt(product.avatarIndex, 10);
        if (!isNaN(idx) && idx >= 0 && idx < product.images.length) {
            return product.images[idx];
        }
        return product.images[0];
    }

    function addProduct(data) {
        ensureSeeded();
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') {
            return { ok: false, error: 'Chỉ quản trị viên mới có quyền thêm sản phẩm.' };
        }

        const list = readStorage(STORAGE_KEYS.PRODUCTS, []);
        const name = String(data.name || '').trim();
        if (!name) return { ok: false, error: 'Vui lòng nhập tên sản phẩm.' };

        const images = Array.isArray(data.images) && data.images.length > 0
            ? data.images.filter(Boolean)
            : ['assets/logo.png'];
        const avatarIndex = Math.min(Math.max(0, parseInt(data.avatarIndex, 10) || 0), images.length - 1);

        // Generate unique product ID
        let nextNum = list.length + 1;
        while (list.some(function (p) { return p.id === 'SP' + String(nextNum).padStart(2, '0'); })) {
            nextNum++;
        }
        const newId = 'SP' + String(nextNum).padStart(2, '0');

        const price = Math.max(0, Number(data.price) || 0);
        const oldPrice = Math.max(0, Number(data.oldPrice) || 0);
        const costPrice = Math.max(0, Number(data.costPrice) || Math.round(price * 0.85));
        const stock = Math.max(0, parseInt(data.stock, 10) || 0);

        const catInfo = resolveProductCategory(data.category || 'laptop', data.subCategory);
        const newProduct = {
            id: newId,
            sku: String(data.sku || ('TZ-2026-' + newId)).trim(),
            name: name,
            brand: String(data.brand || 'T-ZONE').trim(),
            category: catInfo.category,
            subCategory: catInfo.subCategory,
            components: Array.isArray(data.components) ? data.components : [],
            badge: data.badge || 'new',
            flashSale: Boolean(data.flashSale),
            price: price,
            oldPrice: oldPrice,
            costPrice: costPrice,
            stock: stock,
            rating: 0,
            reviewCount: 0,
            specsSummary: String(data.specsSummary || 'Chính hãng T-ZONE • Bảo hành 24 tháng').trim(),
            images: images,
            avatarIndex: avatarIndex,
            configs: Array.isArray(data.configs) && data.configs.length
                ? data.configs
                : [{ label: 'Tiêu chuẩn (Nguyên bản)', extraPrice: 0 }],
            gifts: Array.isArray(data.gifts) && data.gifts.length
                ? data.gifts
                : ['Bảo hành chính hãng 24 tháng tại T-ZONE', 'Miễn phí giao hàng toàn quốc'],
            specs: data.specs && Object.keys(data.specs).length
                ? data.specs
                : { 'Bảo hành': '24 tháng chính hãng', 'Tình trạng': 'Mới 100% Fullbox' },
            description: data.description || '<p>' + escapeBasic(name) + ' chính hãng phân phối bởi T-ZONE.</p>'
        };

        list.unshift(newProduct);
        const saveRes = writeStorage(STORAGE_KEYS.PRODUCTS, list);
        if (!saveRes.ok) return saveRes;
        return { ok: true, product: normalizeProduct(newProduct) };
    }

    function updateProduct(productId, updates) {
        ensureSeeded();
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') {
            return { ok: false, error: 'Chỉ quản trị viên mới có quyền cập nhật sản phẩm.' };
        }

        const list = readStorage(STORAGE_KEYS.PRODUCTS, []);
        const index = list.findIndex(function (p) { return p.id === productId; });
        if (index === -1) return { ok: false, error: 'Không tìm thấy sản phẩm.' };

        const existing = list[index];
        const images = Array.isArray(updates.images) && updates.images.length > 0
            ? updates.images.filter(Boolean)
            : existing.images;
        const avatarIndex = Math.min(
            Math.max(0, parseInt(updates.avatarIndex !== undefined ? updates.avatarIndex : existing.avatarIndex, 10) || 0),
            images.length - 1
        );

        const catUpdates = (updates.category !== undefined || updates.subCategory !== undefined)
            ? resolveProductCategory(
                updates.category !== undefined ? updates.category : existing.category,
                updates.subCategory !== undefined ? updates.subCategory : existing.subCategory
            )
            : resolveProductCategory(existing.category, existing.subCategory);

        const updated = Object.assign({}, existing, updates, {
            id: existing.id,
            category: catUpdates.category,
            subCategory: catUpdates.subCategory,
            images: images,
            avatarIndex: avatarIndex,
            stock: updates.stock !== undefined ? Math.max(0, parseInt(updates.stock, 10) || 0) : existing.stock,
            price: updates.price !== undefined ? Math.max(0, Number(updates.price) || 0) : existing.price,
            oldPrice: updates.oldPrice !== undefined ? Math.max(0, Number(updates.oldPrice) || 0) : existing.oldPrice,
            costPrice: updates.costPrice !== undefined ? Math.max(0, Number(updates.costPrice) || 0) : existing.costPrice
        });

        list[index] = updated;
        const saveRes = writeStorage(STORAGE_KEYS.PRODUCTS, list);
        if (!saveRes.ok) return saveRes;
        return { ok: true, product: normalizeProduct(updated) };
    }

    function deleteProduct(productId) {
        ensureSeeded();
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') {
            return { ok: false, error: 'Chỉ quản trị viên mới có quyền xóa sản phẩm.' };
        }

        const list = readStorage(STORAGE_KEYS.PRODUCTS, []);
        const next = list.filter(function (p) { return p.id !== productId; });
        if (next.length === list.length) {
            return { ok: false, error: 'Không tìm thấy sản phẩm cần xóa.' };
        }
        writeStorage(STORAGE_KEYS.PRODUCTS, next);

        // Clean deleted product from guest & user carts
        writeStorage(STORAGE_KEYS.CART, readStorage(STORAGE_KEYS.CART, []).filter(function (c) {
            return c.productId !== productId;
        }));
        readStorage(STORAGE_KEYS.USERS, []).forEach(function (u) {
            const uKey = getUserCartStorageKey(u.id);
            const uCart = readStorage(uKey, null);
            if (Array.isArray(uCart)) {
                writeStorage(uKey, uCart.filter(function (c) { return c.productId !== productId; }));
            }
        });

        return { ok: true };
    }

    function setProductAvatar(productId, avatarIndex) {
        const product = getProductById(productId);
        if (!product) return { ok: false, error: 'Không tìm thấy sản phẩm.' };
        const clamped = Math.min(Math.max(0, parseInt(avatarIndex, 10) || 0), product.images.length - 1);
        return updateProduct(productId, { avatarIndex: clamped });
    }

    function setProductStock(productId, newStock) {
        const qty = Math.max(0, parseInt(newStock, 10) || 0);
        return updateProduct(productId, { stock: qty });
    }

    function adjustProductStock(productId, delta) {
        const product = getProductById(productId);
        if (!product) return { ok: false, error: 'Không tìm thấy sản phẩm.' };
        const nextStock = Math.max(0, product.stock + (parseInt(delta, 10) || 0));
        return updateProduct(productId, { stock: nextStock });
    }

    function getInventorySummary() {
        const products = getProducts();
        let totalUnits = 0;
        let outOfStock = 0;
        let lowStock = 0;
        let totalInventoryValue = 0;

        products.forEach(function (p) {
            totalUnits += p.stock;
            totalInventoryValue += p.stock * p.costPrice;
            if (p.stock === 0) outOfStock++;
            else if (p.stock <= 5) lowStock++;
        });

        return {
            totalSKUs: products.length,
            totalUnits: totalUnits,
            outOfStock: outOfStock,
            lowStock: lowStock,
            totalInventoryValue: totalInventoryValue
        };
    }

    // ==================== AUTH & ENCRYPTED USER ACCOUNTS ====================
    function sanitizeUserForClient(user) {
        if (!user) return null;
        return {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            role: user.role,
            status: user.status,
            mustChangePassword: Boolean(user.mustChangePassword),
            createdAt: user.createdAt
        };
    }

    function getCurrentUser() {
        ensureSeeded();
        const session = readStorage(STORAGE_KEYS.SESSION, null);
        if (!session || !session.userId) return null;
        const users = readStorage(STORAGE_KEYS.USERS, []);
        const found = users.find(function (u) { return u.id === session.userId; });
        if (!found || found.status === 'locked') {
            writeStorage(STORAGE_KEYS.SESSION, null);
            return null;
        }
        return sanitizeUserForClient(found);
    }

    function register(payload) {
        ensureSeeded();
        const fullName = String(payload.fullName || '').trim();
        const email = String(payload.email || '').trim().toLowerCase();
        const phone = String(payload.phone || '').trim();
        const password = String(payload.password || '');

        if (fullName.length < 2) {
            return { ok: false, error: 'Họ và tên phải có ít nhất 2 ký tự.' };
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return { ok: false, error: 'Địa chỉ email không hợp lệ.' };
        }
        if (!/^[0-9]{10,11}$/.test(phone)) {
            return { ok: false, error: 'Số điện thoại phải gồm 10 hoặc 11 chữ số.' };
        }
        if (password.length < 6) {
            return { ok: false, error: 'Mật khẩu phải có ít nhất 6 ký tự.' };
        }

        const users = readStorage(STORAGE_KEYS.USERS, []);
        if (users.some(function (u) { return u.email.toLowerCase() === email; })) {
            return { ok: false, error: 'Email này đã được đăng ký tài khoản.' };
        }

        const salt = generateSalt();
        const hashed = hashPassword(password, salt);

        const newUser = {
            id: 'USR-' + Date.now().toString(36).toUpperCase(),
            fullName: fullName,
            email: email,
            phone: phone,
            role: 'user',
            status: 'active',
            hashAlgorithm: 'Salted-SHA256-1000x',
            passwordSalt: salt,
            passwordHash: hashed,
            mustChangePassword: false,
            resetRequestedAt: null,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        writeStorage(STORAGE_KEYS.USERS, users);
        writeStorage(STORAGE_KEYS.SESSION, { userId: newUser.id, loginAt: new Date().toISOString() });
        mergeGuestCartToUserOffline(newUser.id);
        claimGuestSessionOrdersOffline(newUser.id);

        return { ok: true, user: sanitizeUserForClient(newUser) };
    }

    function login(emailOrUsername, password) {
        ensureSeeded();
        const identifier = String(emailOrUsername || '').trim().toLowerCase();
        const rawPassword = String(password || '');

        if (!identifier || !rawPassword) {
            return { ok: false, error: 'Vui lòng nhập đầy đủ email và mật khẩu.' };
        }

        const users = readStorage(STORAGE_KEYS.USERS, []);
        const found = users.find(function (u) {
            return u.email.toLowerCase() === identifier || (identifier === 'admin' && u.role === 'admin');
        });

        if (!found) {
            return { ok: false, error: 'Email hoặc mật khẩu không chính xác.' };
        }
        if (found.status === 'locked') {
            return { ok: false, error: 'Tài khoản này đã bị tạm khóa. Vui lòng liên hệ Quản trị viên.' };
        }
        if (!verifyPassword(rawPassword, found.passwordSalt, found.passwordHash)) {
            return { ok: false, error: 'Email hoặc mật khẩu không chính xác.' };
        }

        writeStorage(STORAGE_KEYS.SESSION, { userId: found.id, loginAt: new Date().toISOString() });
        mergeGuestCartToUserOffline(found.id);
        claimGuestSessionOrdersOffline(found.id);
        return { ok: true, user: sanitizeUserForClient(found) };
    }

    function logout() {
        writeStorage(STORAGE_KEYS.SESSION, null);
        return { ok: true };
    }

    function changePassword(currentPassword, newPassword) {
        ensureSeeded();
        const sessionUser = getCurrentUser();
        if (!sessionUser) return { ok: false, error: 'Bạn cần đăng nhập để đổi mật khẩu.' };

        if (String(newPassword || '').length < 6) {
            return { ok: false, error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' };
        }

        const users = readStorage(STORAGE_KEYS.USERS, []);
        const idx = users.findIndex(function (u) { return u.id === sessionUser.id; });
        if (idx === -1) return { ok: false, error: 'Không tìm thấy tài khoản.' };

        if (!verifyPassword(currentPassword, users[idx].passwordSalt, users[idx].passwordHash)) {
            return { ok: false, error: 'Mật khẩu hiện tại không đúng.' };
        }

        const newSalt = generateSalt();
        users[idx].passwordSalt = newSalt;
        users[idx].passwordHash = hashPassword(newPassword, newSalt);
        users[idx].hashAlgorithm = 'Salted-SHA256-1000x';
        users[idx].mustChangePassword = false;
        users[idx].resetRequestedAt = null;
        writeStorage(STORAGE_KEYS.USERS, users);

        return { ok: true };
    }

    function requestPasswordReset(email) {
        ensureSeeded();
        const normalized = String(email || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
            return { ok: false, error: 'Vui lòng nhập email hợp lệ.' };
        }
        const users = readStorage(STORAGE_KEYS.USERS, []);
        const idx = users.findIndex(function (u) { return u.email.toLowerCase() === normalized; });
        if (idx !== -1 && users[idx].role !== 'admin') {
            users[idx].resetRequestedAt = new Date().toISOString();
            writeStorage(STORAGE_KEYS.USERS, users);
        }
        return {
            ok: true,
            message: 'Yêu cầu cấp lại mật khẩu đã được gửi tới Quản trị viên. Vì mật khẩu được mã hóa một chiều, Admin sẽ cấp lại cho bạn một mật khẩu tạm thời mới.'
        };
    }

    function queryProducts(filters) {
        const opts = filters || {};
        const all = getProducts();
        const totalAll = all.length;
        const category = String(opts.category || 'all').trim();
        const sub = String(opts.sub || '').trim();
        const component = String(opts.component || 'all').trim();
        const brand = String(opts.brand || 'all').trim().toLowerCase();
        const priceRange = String(opts.price || 'all').trim();
        const q = String(opts.q || opts.search || '').trim().toLowerCase();
        const sort = String(opts.sort || 'default').trim();
        const limit = Math.max(1, Math.min(100, parseInt(opts.limit, 10) || 12));
        let page = Math.max(1, parseInt(opts.page, 10) || 1);

        let list = all.filter(function (p) {
            if (category && category !== 'all' && p.category !== category) return false;
            if (sub && p.subCategory !== sub) return false;
            if (component && component !== 'all') {
                const comps = Array.isArray(p.components) ? p.components : [];
                if (comps.indexOf(component) === -1) return false;
            }
            if (brand && brand !== 'all' && String(p.brand || '').toLowerCase() !== brand) return false;
            if (priceRange === 'under-15m' && p.price >= 15000000) return false;
            if (priceRange === '15m-25m' && (p.price < 15000000 || p.price > 25000000)) return false;
            if (priceRange === '25m-40m' && (p.price <= 25000000 || p.price > 40000000)) return false;
            if (priceRange === 'over-40m' && p.price <= 40000000) return false;
            if (q) {
                const specsStr = Object.entries(p.specs || {}).map(function (kv) { return kv[0] + ' ' + kv[1]; }).join(' ');
                const hay = (p.name + ' ' + p.sku + ' ' + p.brand + ' ' + (p.specsSummary || '') + ' ' + specsStr).toLowerCase();
                if (hay.indexOf(q) === -1) return false;
            }
            return true;
        });

        if (sort === 'price-asc') {
            list.sort(function (a, b) { return a.price - b.price; });
        } else if (sort === 'price-desc') {
            list.sort(function (a, b) { return b.price - a.price; });
        } else if (sort === 'rating-desc') {
            list.sort(function (a, b) {
                if ((b.rating || 0) !== (a.rating || 0)) return (b.rating || 0) - (a.rating || 0);
                return (b.reviewCount || 0) - (a.reviewCount || 0);
            });
        }

        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        if (page > totalPages) page = totalPages;
        const start = (page - 1) * limit;
        const sliced = list.slice(start, start + limit);

        return {
            ok: true,
            products: sliced,
            pagination: {
                page: page,
                limit: limit,
                total: total,
                totalPages: totalPages,
                totalAll: totalAll
            }
        };
    }

    function getUsersForAdmin() {
        ensureSeeded();
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') return [];

        const users = readStorage(STORAGE_KEYS.USERS, []);
        return users.map(function (u) {
            return {
                id: u.id,
                fullName: u.fullName,
                email: u.email,
                phone: u.phone,
                role: u.role,
                status: u.status,
                hashAlgorithm: u.hashAlgorithm || 'Salted-SHA256-1000x',
                hashPreview: (u.passwordHash || '').slice(0, 14) + '••••••••',
                mustChangePassword: Boolean(u.mustChangePassword),
                resetRequestedAt: u.resetRequestedAt || null,
                createdAt: u.createdAt
            };
        });
    }

    function adminResetPassword(targetUserId, customTempPassword) {
        ensureSeeded();
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') {
            return { ok: false, error: 'Chỉ quản trị viên mới có quyền cấp lại mật khẩu.' };
        }

        const users = readStorage(STORAGE_KEYS.USERS, []);
        const idx = users.findIndex(function (u) { return u.id === targetUserId; });
        if (idx === -1) return { ok: false, error: 'Không tìm thấy tài khoản người dùng.' };

        const tempPassword = customTempPassword && String(customTempPassword).trim()
            ? String(customTempPassword).trim()
            : generateTempPassword();

        if (tempPassword.length < 6) {
            return { ok: false, error: 'Mật khẩu cấp lại phải có ít nhất 6 ký tự.' };
        }

        const newSalt = generateSalt();
        users[idx].passwordSalt = newSalt;
        users[idx].passwordHash = hashPassword(tempPassword, newSalt);
        users[idx].hashAlgorithm = 'Salted-SHA256-1000x';
        users[idx].mustChangePassword = true;
        users[idx].resetRequestedAt = null;
        writeStorage(STORAGE_KEYS.USERS, users);

        return {
            ok: true,
            tempPassword: tempPassword,
            userEmail: users[idx].email,
            userName: users[idx].fullName
        };
    }

    function toggleUserStatus(targetUserId) {
        ensureSeeded();
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') {
            return { ok: false, error: 'Không có quyền thực hiện.' };
        }
        if (currentUser.id === targetUserId) {
            return { ok: false, error: 'Không thể tự khóa tài khoản quản trị đang đăng nhập.' };
        }

        const users = readStorage(STORAGE_KEYS.USERS, []);
        const idx = users.findIndex(function (u) { return u.id === targetUserId; });
        if (idx === -1) return { ok: false, error: 'Không tìm thấy người dùng.' };
        if (users[idx].role === 'admin') {
            return { ok: false, error: 'Không thể khóa tài khoản Quản trị viên.' };
        }

        users[idx].status = users[idx].status === 'locked' ? 'active' : 'locked';
        writeStorage(STORAGE_KEYS.USERS, users);
        return { ok: true, status: users[idx].status };
    }

    // ==================== CART ====================
    function makeCartKey(productId, configLabel) {
        return productId + '::' + String(configLabel || 'Tiêu chuẩn');
    }

    function getUserCartStorageKey(userId) {
        return 'techzone_cart_user_' + String(userId || '');
    }

    function getActiveCartStorageKey() {
        const user = getCurrentUser();
        return user ? getUserCartStorageKey(user.id) : STORAGE_KEYS.CART;
    }

    function mergeGuestCartToUserOffline(userId) {
        if (!userId) return;
        const guestCart = readStorage(STORAGE_KEYS.CART, []);
        if (!Array.isArray(guestCart) || guestCart.length === 0) return;

        const userKey = getUserCartStorageKey(userId);
        const userCart = readStorage(userKey, []);
        const merged = Array.isArray(userCart) ? cloneDeep(userCart) : [];

        guestCart.forEach(function (gItem) {
            const product = getProductById(gItem.productId);
            if (!product) return;
            const addQty = Math.max(1, parseInt(gItem.qty, 10) || 1);
            const currentProdTotal = merged.reduce(function (sum, c) {
                return c.productId === gItem.productId ? sum + (parseInt(c.qty, 10) || 0) : sum;
            }, 0);
            const available = product.stock > 0 ? Math.max(0, product.stock - currentProdTotal) : 0;
            const takeQty = product.stock > 0 ? Math.min(addQty, available) : 0;
            const existingIdx = merged.findIndex(function (c) { return c.key === gItem.key; });

            if (existingIdx !== -1) {
                if (takeQty > 0) merged[existingIdx].qty += takeQty;
            } else if (takeQty > 0 || product.stock <= 0) {
                merged.push({
                    key: gItem.key,
                    productId: gItem.productId,
                    configLabel: gItem.configLabel,
                    qty: takeQty > 0 ? takeQty : addQty
                });
            }
        });

        writeStorage(userKey, merged);
        writeStorage(STORAGE_KEYS.CART, []);
    }

    function getCart() {
        ensureSeeded();
        return readStorage(getActiveCartStorageKey(), []);
    }

    function getCartDetailed() {
        const cart = getCart();
        const products = getProducts();
        const detailed = [];
        const allocatedByProductId = {};

        cart.forEach(function (entry) {
            const prod = products.find(function (p) { return p.id === entry.productId; });
            if (!prod) return;

            const cfg = (prod.configs || []).find(function (c) { return c.label === entry.configLabel; }) ||
                (prod.configs && prod.configs[0]) ||
                { label: entry.configLabel || 'Tiêu chuẩn', extraPrice: 0 };

            const unitPrice = prod.price + (cfg.extraPrice || 0);
            const remainingStock = Math.max(0, prod.stock - (allocatedByProductId[prod.id] || 0));
            const outOfStock = remainingStock <= 0;
            const qty = outOfStock ? 0 : Math.max(1, Math.min(parseInt(entry.qty, 10) || 1, remainingStock));
            allocatedByProductId[prod.id] = (allocatedByProductId[prod.id] || 0) + qty;

            detailed.push({
                key: entry.key,
                productId: prod.id,
                sku: prod.sku,
                name: prod.name,
                brand: prod.brand,
                image: getProductAvatar(prod),
                configLabel: cfg.label,
                unitPrice: unitPrice,
                costPrice: prod.costPrice,
                qty: qty,
                requestedQty: entry.qty,
                stock: prod.stock,
                lineTotal: outOfStock ? 0 : unitPrice * qty,
                outOfStock: outOfStock
            });
        });

        return detailed;
    }

    function getCartCount() {
        const detailed = getCartDetailed();
        return detailed.reduce(function (sum, item) {
            return sum + (item.qty || 0);
        }, 0);
    }

    function addToCart(productId, configLabel, qty) {
        ensureSeeded();
        const product = getProductById(productId);
        if (!product) return { ok: false, error: 'Sản phẩm không tồn tại.' };
        if (product.stock <= 0) return { ok: false, error: 'Sản phẩm tạm hết hàng.' };

        const chosenLabel = configLabel || (product.configs && product.configs[0] ? product.configs[0].label : 'Tiêu chuẩn');
        const addQty = Math.max(1, parseInt(qty, 10) || 1);
        const key = makeCartKey(productId, chosenLabel);

        const cart = getCart();
        const existingIdx = cart.findIndex(function (c) { return c.key === key; });

        // Check total qty of this product across cart variants against available stock
        const currentProductTotalInCart = cart.reduce(function (sum, c) {
            return c.productId === productId ? sum + (parseInt(c.qty, 10) || 0) : sum;
        }, 0);

        if (currentProductTotalInCart + addQty > product.stock) {
            return {
                ok: false,
                error: 'Kho chỉ còn ' + product.stock + ' sản phẩm "' + product.name + '".'
            };
        }

        if (existingIdx !== -1) {
            cart[existingIdx].qty += addQty;
        } else {
            cart.push({
                key: key,
                productId: productId,
                configLabel: chosenLabel,
                qty: addQty
            });
        }

        writeStorage(getActiveCartStorageKey(), cart);
        return { ok: true, cartCount: getCartCount(), product: product };
    }

    function updateCartItemQty(itemKey, newQty) {
        ensureSeeded();
        const cart = getCart();
        const idx = cart.findIndex(function (c) { return c.key === itemKey; });
        if (idx === -1) return { ok: false, error: 'Không tìm thấy sản phẩm trong giỏ.' };

        const product = getProductById(cart[idx].productId);
        if (!product || product.stock <= 0) {
            cart.splice(idx, 1);
            writeStorage(getActiveCartStorageKey(), cart);
            return { ok: false, error: 'Sản phẩm đã hết hàng hoặc không còn tồn tại.' };
        }

        const otherQtySameProduct = cart.reduce(function (sum, c, i) {
            return (i !== idx && c.productId === product.id) ? sum + c.qty : sum;
        }, 0);
        const remainingStock = product.stock - otherQtySameProduct;
        if (remainingStock <= 0) {
            cart.splice(idx, 1);
            writeStorage(getActiveCartStorageKey(), cart);
            return {
                ok: false,
                error: 'Kho chỉ còn ' + product.stock + ' sản phẩm "' + product.name + '".'
            };
        }
        const maxAllowed = remainingStock;

        const targetQty = Math.max(1, parseInt(newQty, 10) || 1);
        if (targetQty > maxAllowed) {
            cart[idx].qty = maxAllowed;
            writeStorage(getActiveCartStorageKey(), cart);
            return {
                ok: false,
                error: 'Số lượng vượt quá tồn kho hiện có (' + product.stock + ' sản phẩm).',
                clampedQty: maxAllowed
            };
        }

        cart[idx].qty = targetQty;
        writeStorage(getActiveCartStorageKey(), cart);
        return { ok: true, qty: targetQty };
    }

    function removeCartItem(itemKey) {
        ensureSeeded();
        const cart = getCart().filter(function (c) { return c.key !== itemKey; });
        writeStorage(getActiveCartStorageKey(), cart);
        return { ok: true };
    }

    function clearCart() {
        writeStorage(getActiveCartStorageKey(), []);
        return { ok: true };
    }

    // ==================== VOUCHERS & ORDERS ====================
    function getVouchers() {
        return typeof VOUCHERS_DATA !== 'undefined' ? VOUCHERS_DATA : [];
    }

    function validateVoucher(code, subtotal, shippingFee) {
        const cleanCode = String(code || '').trim().toUpperCase();
        if (!cleanCode) return { ok: false, error: 'Vui lòng nhập mã giảm giá.' };

        const voucher = getVouchers().find(function (v) { return v.code === cleanCode; });
        if (!voucher) return { ok: false, error: 'Mã giảm giá không tồn tại hoặc đã hết hạn.' };

        if (subtotal < voucher.minOrder) {
            return {
                ok: false,
                error: 'Mã ' + voucher.code + ' áp dụng cho đơn từ ' + Number(voucher.minOrder).toLocaleString('vi-VN') + '₫.'
            };
        }

        let discount = 0;
        if (voucher.type === 'fixed') {
            discount = Math.min(subtotal, voucher.value);
        } else if (voucher.type === 'percent') {
            discount = Math.min(voucher.maxDiscount, Math.round(subtotal * (voucher.value / 100)));
        } else if (voucher.type === 'shipping') {
            if ((shippingFee || 0) <= 0) {
                return {
                    ok: false,
                    error: 'Đơn hàng từ 5.000.000₫ đã được miễn phí vận chuyển mặc định.'
                };
            }
            discount = Math.min(shippingFee, voucher.value);
        }

        return { ok: true, voucher: voucher, discountAmount: discount };
    }

    const BANK_INFO = {
        bankCode: DEFAULT_SITE_SETTINGS.bankCode,
        bankName: DEFAULT_SITE_SETTINGS.bankName,
        bankBin: DEFAULT_SITE_SETTINGS.bankBin,
        accountNumber: DEFAULT_SITE_SETTINGS.accountNumber,
        accountName: DEFAULT_SITE_SETTINGS.accountName
    };

    function getSiteSettings() {
        const stored = readStorage(STORAGE_KEYS.SETTINGS, {});
        const merged = Object.assign({}, DEFAULT_SITE_SETTINGS, stored && typeof stored === 'object' ? stored : {});
        Object.keys(DEFAULT_SITE_SETTINGS).forEach(function (k) {
            if (!merged[k] || typeof merged[k] !== 'string') {
                merged[k] = DEFAULT_SITE_SETTINGS[k];
            }
        });
        return merged;
    }

    function updateSiteSettings(patch) {
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') {
            return { ok: false, error: 'Chỉ quản trị viên mới có quyền thay đổi cài đặt website.' };
        }
        const current = getSiteSettings();
        const next = Object.assign({}, current);

        Object.keys(DEFAULT_SITE_SETTINGS).forEach(function (key) {
            if (patch && Object.prototype.hasOwnProperty.call(patch, key)) {
                const val = String(patch[key] || '').trim();
                if (val) next[key] = val;
            }
        });

        if (!next.siteName) return { ok: false, error: 'Tên website không được để trống.' };
        if (!next.phone) return { ok: false, error: 'Số điện thoại không được để trống.' };
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) {
            return { ok: false, error: 'Email liên hệ không hợp lệ.' };
        }
        if (!/^[0-9]{4,20}$/.test(next.accountNumber.replace(/\s+/g, ''))) {
            return { ok: false, error: 'Số tài khoản ngân hàng chỉ được gồm chữ số (4–20 số).' };
        }
        if (!/^[0-9]{6}$/.test(next.bankBin)) {
            return { ok: false, error: 'Mã BIN ngân hàng (NAPAS) phải gồm đúng 6 chữ số.' };
        }
        next.accountNumber = next.accountNumber.replace(/\s+/g, '');
        next.accountName = next.accountName.toUpperCase();

        const saveRes = writeStorage(STORAGE_KEYS.SETTINGS, next);
        if (!saveRes.ok) return saveRes;
        return { ok: true, settings: next };
    }

    function resetSiteSettings() {
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') {
            return { ok: false, error: 'Chỉ quản trị viên mới có quyền khôi phục cài đặt mặc định.' };
        }
        const fresh = cloneDeep(DEFAULT_SITE_SETTINGS);
        const saveRes = writeStorage(STORAGE_KEYS.SETTINGS, fresh);
        if (!saveRes.ok) return saveRes;
        return { ok: true, settings: fresh };
    }

    function getBankInfo() {
        const s = getSiteSettings();
        return {
            bankCode: s.bankCode,
            bankName: s.bankName,
            bankBin: s.bankBin,
            accountNumber: s.accountNumber,
            accountName: s.accountName
        };
    }

    function deriveDefaultPaymentStatus(order) {
        if (!order) return 'unpaid';
        if (order.paymentStatus) return order.paymentStatus;
        if (order.status === 'completed') return 'paid';
        if (order.paymentMethod === 'QR') {
            return order.status === 'cancelled' ? 'awaiting_payment' : 'paid';
        }
        if (order.paymentMethod === 'COD') return 'unpaid';
        return 'paid';
    }

    function normalizeOrder(order) {
        if (!order) return null;
        const copy = cloneDeep(order);
        copy.paymentStatus = deriveDefaultPaymentStatus(copy);
        copy.paymentConfirmedAt = copy.paymentConfirmedAt || null;
        copy.paymentVerifiedAt = copy.paymentVerifiedAt || null;
        copy.paymentVerifiedBy = copy.paymentVerifiedBy || null;
        return copy;
    }

    function createOrder(orderInput) {
        ensureSeeded();
        const detailedCart = getCartDetailed();
        if (detailedCart.length === 0) {
            return { ok: false, error: 'Giỏ hàng đang trống.' };
        }

        const customerName = String(orderInput.customerName || '').trim();
        const customerPhone = String(orderInput.customerPhone || '').trim();
        const customerEmail = String(orderInput.customerEmail || '').trim().toLowerCase();
        const shippingAddress = String(orderInput.shippingAddress || '').trim();
        const paymentMethod = orderInput.paymentMethod || 'COD';

        if (customerName.length < 2) return { ok: false, error: 'Vui lòng nhập họ và tên người nhận.' };
        if (!/^[0-9]{10,11}$/.test(customerPhone)) return { ok: false, error: 'Số điện thoại phải gồm 10 hoặc 11 chữ số.' };
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) return { ok: false, error: 'Email nhận thông báo không hợp lệ.' };
        if (shippingAddress.length < 8) return { ok: false, error: 'Vui lòng nhập địa chỉ giao hàng chi tiết.' };

        // Verify stock availability across all items in cart
        const rawProducts = readStorage(STORAGE_KEYS.PRODUCTS, []);
        const neededByProductId = {};
        for (let i = 0; i < detailedCart.length; i++) {
            const item = detailedCart[i];
            if (item.outOfStock || item.qty <= 0) {
                return {
                    ok: false,
                    error: 'Sản phẩm "' + item.name + '" hiện đã hết hàng hoặc không đủ tồn kho. Vui lòng xóa khỏi giỏ trước khi đặt.'
                };
            }
            neededByProductId[item.productId] = (neededByProductId[item.productId] || 0) + item.qty;
        }

        for (const pid in neededByProductId) {
            const prod = rawProducts.find(function (p) { return p.id === pid; });
            if (!prod || (parseInt(prod.stock, 10) || 0) < neededByProductId[pid]) {
                const avail = prod ? (parseInt(prod.stock, 10) || 0) : 0;
                return {
                    ok: false,
                    error: 'Sản phẩm "' + (prod ? prod.name : pid) + '" chỉ còn ' + avail + ' sản phẩm trong kho.'
                };
            }
        }

        const subtotal = detailedCart.reduce(function (sum, it) { return sum + it.lineTotal; }, 0);
        const shippingFee = subtotal >= 5000000 ? 0 : 50000;
        let discountAmount = 0;
        let appliedVoucherCode = '';

        const rawVoucherInput = String(orderInput.voucherCode || '').trim();
        if (rawVoucherInput) {
            const vRes = validateVoucher(rawVoucherInput, subtotal, shippingFee);
            if (!vRes.ok) {
                return { ok: false, error: vRes.error || 'Mã giảm giá không hợp lệ.' };
            }
            discountAmount = vRes.discountAmount;
            appliedVoucherCode = vRes.voucher.code;
        }

        // Deduct inventory
        rawProducts.forEach(function (prod) {
            if (neededByProductId[prod.id]) {
                prod.stock = Math.max(0, (parseInt(prod.stock, 10) || 0) - neededByProductId[prod.id]);
            }
        });
        writeStorage(STORAGE_KEYS.PRODUCTS, rawProducts);

        const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);
        const currentUser = getCurrentUser();

        const now = new Date();
        const pad = function (n) { return String(n).padStart(2, '0'); };
        const orderId = 'TZ' + String(now.getFullYear()).slice(-2) + pad(now.getMonth() + 1) + pad(now.getDate()) +
            '-' + String(Math.floor(100 + Math.random() * 900));

        const isQR = paymentMethod === 'QR';
        const isCOD = paymentMethod === 'COD';
        const isInstantPaid = !isQR && !isCOD;
        const newOrder = {
            id: orderId,
            userId: currentUser ? currentUser.id : null,
            customerName: customerName,
            customerPhone: customerPhone,
            customerEmail: customerEmail,
            shippingAddress: shippingAddress,
            note: String(orderInput.note || '').trim(),
            paymentMethod: paymentMethod,
            paymentStatus: isQR ? 'awaiting_payment' : (isCOD ? 'unpaid' : 'paid'),
            paymentConfirmedAt: null,
            paymentVerifiedAt: isInstantPaid ? now.toISOString() : null,
            paymentVerifiedBy: isInstantPaid ? 'Hệ thống' : null,
            voucherCode: appliedVoucherCode,
            discountAmount: discountAmount,
            shippingFee: shippingFee,
            subtotal: subtotal,
            totalAmount: totalAmount,
            status: (isCOD || isQR) ? 'pending' : 'shipping',
            createdAt: now.toISOString(),
            items: detailedCart.map(function (it) {
                return {
                    productId: it.productId,
                    sku: it.sku,
                    productName: it.name,
                    configLabel: it.configLabel,
                    unitPrice: it.unitPrice,
                    costPrice: it.costPrice,
                    qty: it.qty,
                    image: it.image
                };
            })
        };

        const orders = readStorage(STORAGE_KEYS.ORDERS, []);
        orders.unshift(newOrder);
        writeStorage(STORAGE_KEYS.ORDERS, orders);
        if (!currentUser) {
            recordGuestSessionOrderOffline(orderId);
        }
        clearCart();

        return { ok: true, order: normalizeOrder(newOrder) };
    }

    function recordGuestSessionOrderOffline(orderId) {
        try {
            const key = 'techzone_guest_order_ids';
            const raw = sessionStorage.getItem(key);
            const list = raw ? JSON.parse(raw) : [];
            const next = Array.isArray(list) ? list : [];
            if (next.indexOf(orderId) === -1) next.push(orderId);
            sessionStorage.setItem(key, JSON.stringify(next));
        } catch (e) { /* ignore */ }
    }

    function claimGuestSessionOrdersOffline(userId) {
        if (!userId) return;
        try {
            const key = 'techzone_guest_order_ids';
            const raw = sessionStorage.getItem(key);
            if (!raw) return;
            const ids = JSON.parse(raw);
            if (!Array.isArray(ids) || ids.length === 0) {
                sessionStorage.removeItem(key);
                return;
            }
            const orders = readStorage(STORAGE_KEYS.ORDERS, []);
            let changed = false;
            orders.forEach(function (o) {
                if (!o.userId && ids.indexOf(o.id) !== -1) {
                    o.userId = userId;
                    changed = true;
                }
            });
            if (changed) {
                writeStorage(STORAGE_KEYS.ORDERS, orders);
            }
            sessionStorage.removeItem(key);
        } catch (e) { /* ignore */ }
    }

    function getOrders() {
        ensureSeeded();
        return readStorage(STORAGE_KEYS.ORDERS, []).map(normalizeOrder).sort(function (a, b) {
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
    }

    function getOrderById(orderId) {
        if (!orderId) return null;
        const cleanId = String(orderId).trim();
        return getOrders().find(function (o) { return o.id === cleanId; }) || null;
    }

    function getUserOrders(userId) {
        if (!userId) return [];
        return getOrders().filter(function (o) { return o.userId === userId; });
    }

    function markOrderTransferSubmitted(orderId) {
        ensureSeeded();
        const cleanId = String(orderId || '').trim();
        const orders = readStorage(STORAGE_KEYS.ORDERS, []);
        const idx = orders.findIndex(function (o) { return o.id === cleanId; });
        if (idx === -1) return { ok: false, error: 'Không tìm thấy đơn hàng.' };

        const target = orders[idx];
        if (target.status === 'cancelled') {
            return { ok: false, error: 'Đơn hàng này đã bị hủy.' };
        }
        if (target.paymentMethod !== 'QR') {
            return { ok: false, error: 'Đơn hàng này không sử dụng thanh toán QR.' };
        }
        if (deriveDefaultPaymentStatus(target) === 'paid') {
            return { ok: true, order: normalizeOrder(target), alreadyPaid: true };
        }

        target.paymentStatus = 'pending_verification';
        target.paymentConfirmedAt = target.paymentConfirmedAt || new Date().toISOString();
        writeStorage(STORAGE_KEYS.ORDERS, orders);
        return { ok: true, order: normalizeOrder(target) };
    }

    function verifyOrderPayment(orderId) {
        ensureSeeded();
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') {
            return { ok: false, error: 'Chỉ nhân viên / quản trị viên mới có quyền xác nhận thanh toán.' };
        }

        const cleanId = String(orderId || '').trim();
        const orders = readStorage(STORAGE_KEYS.ORDERS, []);
        const idx = orders.findIndex(function (o) { return o.id === cleanId; });
        if (idx === -1) return { ok: false, error: 'Không tìm thấy đơn hàng.' };
        if (orders[idx].status === 'cancelled') {
            return { ok: false, error: 'Không thể xác nhận thanh toán cho đơn hàng đã hủy.' };
        }

        orders[idx].paymentStatus = 'paid';
        orders[idx].paymentVerifiedAt = new Date().toISOString();
        orders[idx].paymentVerifiedBy = currentUser.fullName || currentUser.email;
        writeStorage(STORAGE_KEYS.ORDERS, orders);
        return { ok: true, order: normalizeOrder(orders[idx]) };
    }

    function updateOrderStatus(orderId, newStatus) {
        ensureSeeded();
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') {
            return { ok: false, error: 'Chỉ quản trị viên mới có quyền cập nhật đơn hàng.' };
        }

        const orders = readStorage(STORAGE_KEYS.ORDERS, []);
        const idx = orders.findIndex(function (o) { return o.id === orderId; });
        if (idx === -1) return { ok: false, error: 'Không tìm thấy đơn hàng.' };

        const prevStatus = orders[idx].status;
        if (prevStatus === newStatus) return { ok: true, order: orders[idx] };

        const rawProducts = readStorage(STORAGE_KEYS.PRODUCTS, []);
        if (prevStatus !== 'cancelled' && newStatus === 'cancelled') {
            // Restore stock
            (orders[idx].items || []).forEach(function (item) {
                const prod = rawProducts.find(function (p) { return p.id === item.productId; });
                if (prod) {
                    prod.stock = (parseInt(prod.stock, 10) || 0) + (parseInt(item.qty, 10) || 0);
                }
            });
            writeStorage(STORAGE_KEYS.PRODUCTS, rawProducts);
        } else if (prevStatus === 'cancelled' && newStatus !== 'cancelled') {
            // Re-deduct stock if available
            for (let i = 0; i < (orders[idx].items || []).length; i++) {
                const item = orders[idx].items[i];
                const prod = rawProducts.find(function (p) { return p.id === item.productId; });
                if (!prod || (parseInt(prod.stock, 10) || 0) < item.qty) {
                    return { ok: false, error: 'Không đủ tồn kho để khôi phục đơn hàng này.' };
                }
            }
            (orders[idx].items || []).forEach(function (item) {
                const prod = rawProducts.find(function (p) { return p.id === item.productId; });
                if (prod) prod.stock -= item.qty;
            });
            writeStorage(STORAGE_KEYS.PRODUCTS, rawProducts);
        }

        orders[idx].status = newStatus;
        if (newStatus === 'completed' && orders[idx].paymentMethod === 'COD' && orders[idx].paymentStatus !== 'paid') {
            orders[idx].paymentStatus = 'paid';
            orders[idx].paymentVerifiedAt = orders[idx].paymentVerifiedAt || new Date().toISOString();
        }
        writeStorage(STORAGE_KEYS.ORDERS, orders);
        return { ok: true, order: normalizeOrder(orders[idx]) };
    }

    function getAdminAnalytics(targetYear) {
        const orders = getOrders();
        const products = getProducts();
        const chartYear = parseInt(targetYear, 10) || new Date().getFullYear();

        const monthlyStats = [];
        for (let m = 1; m <= 12; m++) {
            monthlyStats.push({
                month: m,
                label: 'T' + m,
                revenue: 0,
                profit: 0,
                orders: 0,
                itemsSold: 0
            });
        }

        let totalRevenue = 0;
        let totalProfit = 0;
        let activeOrdersCount = 0;
        let pendingOrdersCount = 0;
        let awaitingPaymentCount = 0;
        let totalItemsSold = 0;

        const soldByProductMap = {};

        orders.forEach(function (order) {
            if (order.status === 'pending') pendingOrdersCount++;
            if (order.status === 'cancelled') return;

            const isConfirmed = order.paymentStatus === 'paid' ||
                order.status === 'shipping' ||
                order.status === 'completed';

            if (!isConfirmed) {
                awaitingPaymentCount++;
                return;
            }

            activeOrdersCount++;
            const orderRev = Number(order.totalAmount) || 0;
            const orderCost = (order.items || []).reduce(function (sum, it) {
                return sum + (Number(it.costPrice) || Math.round(it.unitPrice * 0.85)) * (it.qty || 1);
            }, 0);
            const shippingDiscount = order.voucherCode === 'FREESHIP'
                ? Math.min(Number(order.shippingFee) || 0, Number(order.discountAmount) || 0)
                : 0;
            const productDiscount = Math.max(0, (Number(order.discountAmount) || 0) - shippingDiscount);
            const orderProfit = Math.max(0, (Number(order.subtotal) || orderRev) - productDiscount - orderCost);

            totalRevenue += orderRev;
            totalProfit += orderProfit;

            const dt = new Date(order.createdAt);
            const isMatchingYear = !isNaN(dt.getTime()) && dt.getFullYear() === chartYear;
            const monthIdx = isMatchingYear ? dt.getMonth() : -1;
            let orderItemsCount = 0;

            (order.items || []).forEach(function (it) {
                const qty = parseInt(it.qty, 10) || 1;
                orderItemsCount += qty;
                totalItemsSold += qty;

                const lineRev = (Number(it.unitPrice) || 0) * qty;
                const lineCost = (Number(it.costPrice) || Math.round((Number(it.unitPrice) || 0) * 0.85)) * qty;
                const lineProfit = Math.max(0, lineRev - lineCost);

                if (!soldByProductMap[it.productId]) {
                    const liveProd = products.find(function (p) { return p.id === it.productId; });
                    soldByProductMap[it.productId] = {
                        productId: it.productId,
                        sku: it.sku || (liveProd ? liveProd.sku : it.productId),
                        name: liveProd ? liveProd.name : it.productName,
                        image: liveProd ? getProductAvatar(liveProd) : (it.image || 'assets/logo.png'),
                        category: liveProd ? liveProd.category : '',
                        currentStock: liveProd ? liveProd.stock : 0,
                        qtySold: 0,
                        revenue: 0,
                        profit: 0,
                        lastSoldAt: order.createdAt
                    };
                }
                const entry = soldByProductMap[it.productId];
                entry.qtySold += qty;
                entry.revenue += lineRev;
                entry.profit += lineProfit;
                if (new Date(order.createdAt) > new Date(entry.lastSoldAt)) {
                    entry.lastSoldAt = order.createdAt;
                }
            });

            if (monthIdx >= 0 && monthlyStats[monthIdx]) {
                monthlyStats[monthIdx].revenue += orderRev;
                monthlyStats[monthIdx].profit += orderProfit;
                monthlyStats[monthIdx].orders += 1;
                monthlyStats[monthIdx].itemsSold += orderItemsCount;
            }
        });

        const soldProducts = Object.values(soldByProductMap).sort(function (a, b) {
            return b.revenue - a.revenue;
        });

        return {
            chartYear: chartYear,
            totalRevenue: totalRevenue,
            totalProfit: totalProfit,
            activeOrdersCount: activeOrdersCount,
            pendingOrdersCount: pendingOrdersCount,
            awaitingPaymentCount: awaitingPaymentCount,
            totalItemsSold: totalItemsSold,
            monthlyStats: monthlyStats,
            soldProducts: soldProducts
        };
    }

    // ==================== REAL USER REVIEWS ====================
    function canUserReviewProduct(userId, productId) {
        if (!userId) {
            return { eligible: false, reason: 'not-logged-in' };
        }
        const users = readStorage(STORAGE_KEYS.USERS, []);
        const user = users.find(function (u) { return u.id === userId; });
        if (!user) return { eligible: false, reason: 'not-logged-in' };
        if (user.role === 'admin') {
            return { eligible: false, reason: 'admin-cannot-review' };
        }

        const userOrders = getOrders().filter(function (o) {
            return o.userId === userId && o.status !== 'cancelled';
        });

        let matchedOrder = null;
        for (let i = 0; i < userOrders.length; i++) {
            const hasItem = (userOrders[i].items || []).some(function (it) {
                return it.productId === productId;
            });
            if (hasItem) {
                matchedOrder = userOrders[i];
                break;
            }
        }

        if (!matchedOrder) {
            return { eligible: false, reason: 'not-purchased' };
        }

        const existing = getAllReviews().find(function (r) {
            return r.type === 'product' && r.productId === productId && r.userId === userId;
        });

        return {
            eligible: true,
            orderId: matchedOrder.id,
            existingReview: existing || null
        };
    }

    function submitProductReview(productId, rating, comment) {
        ensureSeeded();
        const user = getCurrentUser();
        if (!user) return { ok: false, error: 'Bạn cần đăng nhập để gửi đánh giá.' };

        const check = canUserReviewProduct(user.id, productId);
        if (!check.eligible) {
            if (check.reason === 'admin-cannot-review') {
                return { ok: false, error: 'Tài khoản Quản trị viên không thể gửi đánh giá sản phẩm.' };
            }
            return { ok: false, error: 'Chỉ khách hàng đã mua sản phẩm này tại T-ZONE mới có thể gửi đánh giá.' };
        }

        const stars = parseInt(rating, 10);
        if (isNaN(stars) || stars < 1 || stars > 5) {
            return { ok: false, error: 'Vui lòng chọn số sao đánh giá từ 1 đến 5.' };
        }
        const cleanComment = String(comment || '').trim();
        if (cleanComment.length < 8) {
            return { ok: false, error: 'Nội dung đánh giá phải có ít nhất 8 ký tự.' };
        }

        const product = getProductById(productId);
        const reviews = readStorage(STORAGE_KEYS.REVIEWS, []);
        const existingIdx = reviews.findIndex(function (r) {
            return r.type === 'product' && r.productId === productId && r.userId === user.id;
        });

        if (existingIdx !== -1) {
            reviews[existingIdx].rating = stars;
            reviews[existingIdx].comment = cleanComment;
            reviews[existingIdx].updatedAt = new Date().toISOString();
            writeStorage(STORAGE_KEYS.REVIEWS, reviews);
            return { ok: true, review: reviews[existingIdx], updated: true };
        }

        const newReview = {
            id: 'REV-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(),
            type: 'product',
            productId: productId,
            productName: product ? product.name : productId,
            userId: user.id,
            userName: user.fullName,
            userEmail: user.email,
            orderId: check.orderId,
            verifiedPurchase: true,
            rating: stars,
            comment: cleanComment,
            createdAt: new Date().toISOString()
        };

        reviews.unshift(newReview);
        writeStorage(STORAGE_KEYS.REVIEWS, reviews);
        return { ok: true, review: newReview, updated: false };
    }

    function canUserReviewStore(userId) {
        if (!userId) return { eligible: false, reason: 'not-logged-in' };
        const users = readStorage(STORAGE_KEYS.USERS, []);
        const user = users.find(function (u) { return u.id === userId; });
        if (!user) return { eligible: false, reason: 'not-logged-in' };
        if (user.role === 'admin') return { eligible: false, reason: 'admin-cannot-review' };

        const order = getOrders().find(function (o) {
            return o.userId === userId && o.status !== 'cancelled';
        });
        if (!order) return { eligible: false, reason: 'not-purchased' };

        const existing = getAllReviews().find(function (r) {
            return r.type === 'store' && r.userId === userId;
        });

        return { eligible: true, orderId: order.id, existingReview: existing || null };
    }

    function submitStoreReview(rating, comment) {
        ensureSeeded();
        const user = getCurrentUser();
        if (!user) return { ok: false, error: 'Bạn cần đăng nhập để gửi đánh giá trải nghiệm.' };

        const check = canUserReviewStore(user.id);
        if (!check.eligible) {
            return { ok: false, error: 'Chỉ khách hàng đã có đơn hàng tại T-ZONE mới có thể gửi đánh giá trải nghiệm.' };
        }

        const stars = parseInt(rating, 10);
        if (isNaN(stars) || stars < 1 || stars > 5) {
            return { ok: false, error: 'Vui lòng chọn số sao đánh giá từ 1 đến 5.' };
        }
        const cleanComment = String(comment || '').trim();
        if (cleanComment.length < 8) {
            return { ok: false, error: 'Nội dung đánh giá phải có ít nhất 8 ký tự.' };
        }

        const reviews = readStorage(STORAGE_KEYS.REVIEWS, []);
        const existingIdx = reviews.findIndex(function (r) {
            return r.type === 'store' && r.userId === user.id;
        });

        if (existingIdx !== -1) {
            reviews[existingIdx].rating = stars;
            reviews[existingIdx].comment = cleanComment;
            reviews[existingIdx].updatedAt = new Date().toISOString();
            writeStorage(STORAGE_KEYS.REVIEWS, reviews);
            return { ok: true, review: reviews[existingIdx], updated: true };
        }

        const newReview = {
            id: 'REV-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(),
            type: 'store',
            productId: null,
            productName: 'Trải nghiệm mua sắm tại T-ZONE',
            userId: user.id,
            userName: user.fullName,
            userEmail: user.email,
            orderId: check.orderId,
            verifiedPurchase: true,
            rating: stars,
            comment: cleanComment,
            createdAt: new Date().toISOString()
        };

        reviews.unshift(newReview);
        writeStorage(STORAGE_KEYS.REVIEWS, reviews);
        return { ok: true, review: newReview, updated: false };
    }

    function deleteReview(reviewId) {
        ensureSeeded();
        const currentUser = getCurrentUser();
        if (!currentUser) return { ok: false, error: 'Không có quyền thực hiện.' };

        const reviews = readStorage(STORAGE_KEYS.REVIEWS, []);
        const target = reviews.find(function (r) { return r.id === reviewId; });
        if (!target) return { ok: false, error: 'Không tìm thấy đánh giá.' };
        if (currentUser.role !== 'admin' && target.userId !== currentUser.id) {
            return { ok: false, error: 'Bạn không có quyền xóa đánh giá này.' };
        }

        writeStorage(STORAGE_KEYS.REVIEWS, reviews.filter(function (r) { return r.id !== reviewId; }));
        return { ok: true };
    }

    // ==================== CONTACT TICKETS ====================
    function submitContact(payload) {
        ensureSeeded();
        const name = String(payload.name || '').trim();
        const email = String(payload.email || '').trim();
        const phone = String(payload.phone || '').trim();
        const topic = String(payload.topic || '').trim();
        const topicLabel = String(payload.topicLabel || topic).trim();
        const message = String(payload.message || '').trim();

        if (name.length < 2) return { ok: false, error: 'Họ và tên phải có ít nhất 2 ký tự.' };
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Email không hợp lệ.' };
        if (!/^[0-9]{10,11}$/.test(phone)) return { ok: false, error: 'Số điện thoại phải gồm 10 hoặc 11 chữ số.' };
        if (!topic) return { ok: false, error: 'Vui lòng chọn chủ đề liên hệ.' };
        if (message.length < 10) return { ok: false, error: 'Nội dung chi tiết cần ít nhất 10 ký tự.' };

        const contacts = readStorage(STORAGE_KEYS.CONTACTS, []);
        const ticket = {
            id: 'LH-' + String(Date.now()).slice(-6),
            name: name,
            email: email,
            phone: phone,
            topic: topic,
            topicLabel: topicLabel,
            message: message,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        contacts.unshift(ticket);
        writeStorage(STORAGE_KEYS.CONTACTS, contacts);
        return { ok: true, ticket: ticket };
    }

    function getContacts() {
        ensureSeeded();
        return readStorage(STORAGE_KEYS.CONTACTS, []);
    }

    function updateContactStatus(ticketId, status) {
        ensureSeeded();
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') return { ok: false, error: 'Không có quyền.' };

        const contacts = readStorage(STORAGE_KEYS.CONTACTS, []);
        const idx = contacts.findIndex(function (c) { return c.id === ticketId; });
        if (idx === -1) return { ok: false, error: 'Không tìm thấy yêu cầu.' };

        contacts[idx].status = status;
        writeStorage(STORAGE_KEYS.CONTACTS, contacts);
        return { ok: true };
    }

    function deleteContact(ticketId) {
        ensureSeeded();
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'admin') return { ok: false, error: 'Không có quyền.' };

        const contacts = readStorage(STORAGE_KEYS.CONTACTS, []).filter(function (c) {
            return c.id !== ticketId;
        });
        writeStorage(STORAGE_KEYS.CONTACTS, contacts);
        return { ok: true };
    }

    function escapeBasic(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    ensureSeeded();

    global.TechZoneStore = {
        STORAGE_KEYS: STORAGE_KEYS,
        sha256Hex: sha256Hex,
        hashPassword: hashPassword,
        verifyPassword: verifyPassword,
        generateTempPassword: generateTempPassword,

        // Products & Inventory
        getProducts: getProducts,
        refreshProducts: function () { return Promise.resolve(getProducts()); },
        queryProducts: queryProducts,
        getProductById: getProductById,
        getProductAvatar: getProductAvatar,
        addProduct: addProduct,
        updateProduct: updateProduct,
        deleteProduct: deleteProduct,
        setProductAvatar: setProductAvatar,
        setProductStock: setProductStock,
        adjustProductStock: adjustProductStock,
        getInventorySummary: getInventorySummary,

        // Auth & Users
        getCurrentUser: getCurrentUser,
        register: register,
        login: login,
        logout: logout,
        changePassword: changePassword,
        requestPasswordReset: requestPasswordReset,
        getUsersForAdmin: getUsersForAdmin,
        adminResetPassword: adminResetPassword,
        toggleUserStatus: toggleUserStatus,

        // Cart
        getCart: getCart,
        getCartDetailed: getCartDetailed,
        getCartCount: getCartCount,
        addToCart: addToCart,
        updateCartItemQty: updateCartItemQty,
        removeCartItem: removeCartItem,
        clearCart: clearCart,

        // Site Settings & Bank Info
        DEFAULT_SITE_SETTINGS: DEFAULT_SITE_SETTINGS,
        VIETQR_BANKS: VIETQR_BANKS,
        getSiteSettings: getSiteSettings,
        updateSiteSettings: updateSiteSettings,
        resetSiteSettings: resetSiteSettings,
        getBankInfo: getBankInfo,

        // Vouchers & Orders & Analytics
        BANK_INFO: BANK_INFO,
        getVouchers: getVouchers,
        validateVoucher: validateVoucher,
        createOrder: createOrder,
        getOrders: getOrders,
        getOrderById: getOrderById,
        getUserOrders: getUserOrders,
        markOrderTransferSubmitted: markOrderTransferSubmitted,
        verifyOrderPayment: verifyOrderPayment,
        updateOrderStatus: updateOrderStatus,
        getAdminAnalytics: getAdminAnalytics,

        // Real Reviews
        getAllReviews: getAllReviews,
        getProductReviews: getProductReviews,
        getProductRatingStats: getProductRatingStats,
        canUserReviewProduct: canUserReviewProduct,
        submitProductReview: submitProductReview,
        canUserReviewStore: canUserReviewStore,
        submitStoreReview: submitStoreReview,
        deleteReview: deleteReview,

        // Contacts
        submitContact: submitContact,
        getContacts: getContacts,
        updateContactStatus: updateContactStatus,
        deleteContact: deleteContact
    };
})(window);
