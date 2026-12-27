/* ==========================================================================
   T-ZONE - API BRIDGE (API-BRIDGE.JS) — ASYNC FETCH + CSRF (PHP + MySQL)
   Thay thế lớp lưu trữ localStorage của TechZoneStore bằng REST API bất đồng bộ:
     - Web bán hàng & Phân hệ Admin: PHP + MySQL (thư mục /api)
   Cung cấp:
     - window.TechZoneApiReady : Promise hoàn tất nạp bootstrap trước khi render UI
     - Tự động gắn X-CSRF-Token cho mọi thao tác ghi và tự làm mới nếu hết hạn phiên
     - Đồng bộ trạng thái giỏ hàng / dữ liệu giữa nhiều tab qua BroadcastChannel
     - Tự động quay về chế độ offline (localStorage) nếu mở qua file:// hoặc mất máy chủ
   ========================================================================== */
(function (global) {
    'use strict';

    const Store = global.TechZoneStore;
    if (!Store) {
        global.TechZoneApiReady = Promise.resolve({ enabled: false, reason: 'store-missing' });
        return;
    }

    const scriptEl = document.currentScript;
    const scriptSrc = scriptEl ? scriptEl.src : '';
    const isSubPagePath = /(^|[\\/])html[\\/]/i.test(global.location.pathname || '');
    const fallbackApiBase = isSubPagePath ? '../api/' : 'api/';
    const API_BASE = /js\/api-bridge\.js(\?.*)?$/i.test(scriptSrc)
        ? scriptSrc.replace(/js\/api-bridge\.js(\?.*)?$/i, 'api/')
        : fallbackApiBase;

    let csrfToken = '';
    const syncChannel = typeof global.BroadcastChannel !== 'undefined'
        ? new global.BroadcastChannel('techzone_sync_v1')
        : null;

    function cloneDeep(obj) {
        return obj === undefined ? undefined : JSON.parse(JSON.stringify(obj));
    }

    function notifyOtherTabs(topic) {
        if (!syncChannel) return;
        try {
            syncChannel.postMessage({ topic: topic || 'all', ts: Date.now() });
        } catch (e) { /* ignore */ }
    }

    // ==================== HTTP BẤT ĐỒNG BỘ (NATIVE FETCH) ====================
    async function httpRequest(method, url, body, headers, isSameOrigin) {
        try {
            const reqHeaders = Object.assign({ Accept: 'application/json' }, headers || {});
            const fetchOpts = {
                method: method,
                headers: reqHeaders,
                credentials: isSameOrigin ? 'same-origin' : 'omit',
                cache: 'no-store'
            };

            if (body !== undefined && body !== null && method !== 'GET' && method !== 'HEAD') {
                reqHeaders['Content-Type'] = 'application/json; charset=utf-8';
                fetchOpts.body = JSON.stringify(body);
            }

            const response = await global.fetch(url, fetchOpts);
            const rawText = await response.text();
            let data = null;
            try {
                data = rawText ? JSON.parse(rawText) : null;
            } catch (e) {
                data = null;
            }

            if (!data || typeof data !== 'object') {
                return {
                    ok: false,
                    status: response.status,
                    error: 'Máy chủ phản hồi không hợp lệ (HTTP ' + response.status + ').'
                };
            }
            if (typeof data.ok === 'undefined') {
                data.ok = response.ok;
            }
            data.status = response.status;
            return data;
        } catch (err) {
            return {
                ok: false,
                status: 0,
                error: 'Không kết nối được máy chủ. Vui lòng kiểm tra XAMPP / dịch vụ API.'
            };
        }
    }

    async function ensureCsrfToken() {
        if (csrfToken) return csrfToken;
        const res = await httpRequest('GET', API_BASE + 'auth.php', null, {}, true);
        if (res && res.csrfToken) {
            csrfToken = String(res.csrfToken);
        }
        return csrfToken;
    }

    async function phpApi(method, path, body, retried) {
        const upper = String(method || 'GET').toUpperCase();
        const headers = {};
        if (upper !== 'GET' && upper !== 'HEAD' && upper !== 'OPTIONS') {
            if (!csrfToken) {
                await ensureCsrfToken();
            }
            if (csrfToken) {
                headers['X-CSRF-Token'] = csrfToken;
            }
        }

        const res = await httpRequest(upper, API_BASE + path, body, headers, true);
        if (res && res.csrfToken) {
            csrfToken = String(res.csrfToken);
        }

        if (res && res.status === 403 && res.csrfRequired && !retried) {
            csrfToken = '';
            await ensureCsrfToken();
            if (csrfToken) {
                return phpApi(upper, path, body, true);
            }
        }
        return res;
    }

    // ==================== BOOTSTRAP CACHE ====================
    const cache = {
        user: null,
        products: [],
        vouchers: [],
        settings: null,
        reviews: [],
        cart: [],
        cartDetailed: [],
        cartCount: 0
    };

    function applyCart(res) {
        if (!res) return;
        if (Array.isArray(res.cart)) cache.cart = res.cart;
        if (Array.isArray(res.cartDetailed)) cache.cartDetailed = res.cartDetailed;
        if (typeof res.cartCount === 'number') cache.cartCount = res.cartCount;
    }

    async function refreshProducts() {
        const res = await phpApi('GET', 'products.php');
        if (res.ok && Array.isArray(res.products)) cache.products = res.products;
    }

    async function refreshReviews() {
        const res = await phpApi('GET', 'reviews.php');
        if (res.ok && Array.isArray(res.reviews)) cache.reviews = res.reviews;
    }

    async function refreshSettings() {
        const res = await phpApi('GET', 'settings.php');
        if (res.ok && res.settings) cache.settings = res.settings;
    }

    async function refreshCart() {
        applyCart(await phpApi('GET', 'cart.php'));
    }

    async function loadBootstrap() {
        const res = await phpApi('GET', 'bootstrap.php');
        if (!res.ok) return res;
        if (res.csrfToken) csrfToken = String(res.csrfToken);
        cache.user = res.user || null;
        cache.products = Array.isArray(res.products) ? res.products : [];
        cache.vouchers = Array.isArray(res.vouchers) ? res.vouchers : [];
        cache.settings = res.settings || null;
        cache.reviews = Array.isArray(res.reviews) ? res.reviews : [];
        applyCart(res);
        return res;
    }

    function buildApiModeObject(enabled, reason) {
        return {
            enabled: Boolean(enabled),
            reason: reason || '',
            apiBase: API_BASE,
            getCsrfToken: function () { return csrfToken; },
            phpHealth: async function () {
                if (!/^https?:$/i.test(global.location.protocol)) {
                    return { ok: false, status: 0, error: 'Đang mở bằng file://. Cần chạy qua http://localhost (XAMPP/Apache).' };
                }
                return phpApi('GET', 'health.php');
            },
            reloadAll: loadBootstrap
        };
    }

    function installStoreOverrides() {
        // ==================== PRODUCTS & INVENTORY ====================
        Store.getProducts = function () { return cloneDeep(cache.products); };
        Store.refreshProducts = async function () {
            await refreshProducts();
            return cloneDeep(cache.products);
        };
        Store.getProductById = function (id) {
            const p = cache.products.find(function (x) { return x.id === id; });
            return p ? cloneDeep(p) : null;
        };
        Store.queryProducts = async function (filters) {
            const opts = filters || {};
            const params = new URLSearchParams();
            if (opts.category && opts.category !== 'all') params.set('category', opts.category);
            if (opts.sub) params.set('sub', opts.sub);
            if (opts.component && opts.component !== 'all') params.set('component', opts.component);
            if (opts.brand && opts.brand !== 'all') params.set('brand', opts.brand);
            if (opts.price && opts.price !== 'all') params.set('price', opts.price);
            if (opts.minPrice !== undefined && opts.minPrice !== '') params.set('minPrice', String(opts.minPrice));
            if (opts.maxPrice !== undefined && opts.maxPrice !== '') params.set('maxPrice', String(opts.maxPrice));
            if (opts.q) params.set('q', opts.q);
            if (opts.sort && opts.sort !== 'default') params.set('sort', opts.sort);
            params.set('page', String(Math.max(1, parseInt(opts.page, 10) || 1)));
            params.set('limit', String(Math.max(1, Math.min(100, parseInt(opts.limit, 10) || 12))));

            const res = await phpApi('GET', 'products.php?' + params.toString());
            if (res.ok && Array.isArray(res.products)) {
                return res;
            }
            return {
                ok: false,
                error: res.error || 'Không tải được danh sách sản phẩm.',
                products: [],
                pagination: { page: 1, limit: 12, total: 0, totalPages: 1, totalAll: cache.products.length }
            };
        };

        async function afterProductMutation(res) {
            await refreshProducts();
            notifyOtherTabs('products');
            return res;
        }

        Store.addProduct = async function (data) {
            const res = await phpApi('POST', 'products.php', data);
            return afterProductMutation(res);
        };
        Store.updateProduct = async function (productId, updates) {
            const body = Object.assign({}, updates, { id: productId });
            const res = await phpApi('PUT', 'products.php', body);
            return afterProductMutation(res);
        };
        Store.deleteProduct = async function (productId) {
            const q = '?id=' + encodeURIComponent(productId);
            const res = await phpApi('DELETE', 'products.php' + q, null);
            await refreshCart();
            return afterProductMutation(res);
        };
        Store.setProductAvatar = async function (productId, avatarIndex) {
            const res = await phpApi('PUT', 'products.php', { id: productId, action: 'set_avatar', avatarIndex: avatarIndex });
            return afterProductMutation(res);
        };
        Store.setProductStock = async function (productId, stock) {
            const res = await phpApi('PUT', 'products.php', { id: productId, action: 'set_stock', stock: stock });
            return afterProductMutation(res);
        };
        Store.adjustProductStock = async function (productId, delta) {
            const res = await phpApi('PUT', 'products.php', { id: productId, action: 'adjust_stock', delta: delta });
            return afterProductMutation(res);
        };
        Store.getInventorySummary = function () {
            let totalUnits = 0, outOfStock = 0, lowStock = 0, totalInventoryValue = 0;
            cache.products.forEach(function (p) {
                totalUnits += p.stock;
                totalInventoryValue += p.stock * p.costPrice;
                if (p.stock === 0) outOfStock++;
                else if (p.stock <= 5) lowStock++;
            });
            return { totalSKUs: cache.products.length, totalUnits: totalUnits, outOfStock: outOfStock, lowStock: lowStock, totalInventoryValue: totalInventoryValue };
        };

        // ==================== AUTH & USERS ====================
        Store.getCurrentUser = function () { return cache.user ? cloneDeep(cache.user) : null; };

        async function afterAuth(res) {
            if (res.ok) {
                cache.user = res.user || null;
                if (Array.isArray(res.cart)) {
                    applyCart(res);
                } else {
                    await refreshCart();
                }
                notifyOtherTabs('auth');
            }
            return res;
        }

        Store.login = async function (email, password) {
            const res = await phpApi('POST', 'auth.php', { action: 'login', email: email, password: password });
            return afterAuth(res);
        };
        Store.register = async function (payload) {
            const res = await phpApi('POST', 'auth.php', Object.assign({ action: 'register' }, payload));
            return afterAuth(res);
        };
        Store.logout = async function () {
            const res = await phpApi('POST', 'auth.php', { action: 'logout' });
            cache.user = null;
            if (res.ok && Array.isArray(res.cart)) {
                applyCart(res);
            } else {
                await refreshCart();
            }
            notifyOtherTabs('auth');
            return res.ok ? res : { ok: true };
        };
        Store.changePassword = async function (currentPassword, newPassword) {
            const res = await phpApi('POST', 'auth.php', { action: 'change_password', currentPassword: currentPassword, newPassword: newPassword });
            if (res.ok && res.user) cache.user = res.user;
            return res;
        };
        Store.requestPasswordReset = function (email) {
            return phpApi('POST', 'auth.php', { action: 'forgot_password', email: email });
        };
        Store.getUsersForAdmin = async function () {
            const res = await phpApi('GET', 'users.php', null);
            return res.ok && Array.isArray(res.users) ? res.users : [];
        };
        Store.adminResetPassword = function (userId, tempPassword) {
            return phpApi('POST', 'users.php', { action: 'reset_password', userId: userId, tempPassword: tempPassword || '' });
        };
        Store.toggleUserStatus = function (userId) {
            return phpApi('POST', 'users.php', { action: 'toggle_status', userId: userId });
        };

        // ==================== CART ====================
        Store.getCart = function () { return cloneDeep(cache.cart); };
        Store.getCartDetailed = function () { return cloneDeep(cache.cartDetailed); };
        Store.getCartCount = function () { return cache.cartCount; };
        Store.addToCart = async function (productId, configLabel, qty) {
            const res = await phpApi('POST', 'cart.php', { productId: productId, configLabel: configLabel || '', qty: qty || 1 });
            applyCart(res);
            if (res.ok) {
                res.cartCount = cache.cartCount;
                notifyOtherTabs('cart');
            }
            return res;
        };
        Store.updateCartItemQty = async function (key, qty) {
            const res = await phpApi('PUT', 'cart.php', { key: key, qty: qty });
            applyCart(res);
            notifyOtherTabs('cart');
            return res;
        };
        Store.removeCartItem = async function (key) {
            const res = await phpApi('DELETE', 'cart.php', { key: key });
            applyCart(res);
            notifyOtherTabs('cart');
            return res;
        };
        Store.clearCart = async function () {
            const res = await phpApi('DELETE', 'cart.php?clear=1', { clear: true });
            applyCart(res);
            notifyOtherTabs('cart');
            return res;
        };

        // ==================== SETTINGS & VOUCHERS ====================
        Store.getSiteSettings = function () {
            return Object.assign({}, Store.DEFAULT_SITE_SETTINGS, cache.settings || {});
        };
        Store.getBankInfo = function () {
            const s = Store.getSiteSettings();
            return { bankCode: s.bankCode, bankName: s.bankName, bankBin: s.bankBin, accountNumber: s.accountNumber, accountName: s.accountName };
        };
        Store.updateSiteSettings = async function (patch) {
            const res = await phpApi('PUT', 'settings.php', patch);
            if (res.ok && res.settings) cache.settings = res.settings;
            else await refreshSettings();
            notifyOtherTabs('settings');
            return res;
        };
        Store.resetSiteSettings = async function () {
            const res = await phpApi('POST', 'settings.php', { action: 'reset' });
            if (res.ok && res.settings) cache.settings = res.settings;
            notifyOtherTabs('settings');
            return res;
        };
        Store.getVouchers = function () { return cloneDeep(cache.vouchers); };
        Store.validateVoucher = function (code, subtotal, shippingFee) {
            const q = '?code=' + encodeURIComponent(String(code || '')) +
                '&subtotal=' + encodeURIComponent(String(Number(subtotal) || 0)) +
                '&shippingFee=' + encodeURIComponent(String(Number(shippingFee) || 0));
            return phpApi('GET', 'vouchers.php' + q);
        };

        // ==================== ORDERS & ANALYTICS ====================
        Store.createOrder = async function (orderInput) {
            const res = await phpApi('POST', 'orders.php', orderInput);
            if (res.ok) {
                await Promise.all([refreshCart(), refreshProducts()]);
                notifyOtherTabs('orders');
            }
            return res;
        };
        Store.getOrders = async function () {
            const res = await phpApi('GET', 'orders.php', null);
            return res.ok && Array.isArray(res.orders) ? res.orders : [];
        };
        Store.getOrderById = async function (orderId, token) {
            if (!orderId) return null;
            const cleanId = encodeURIComponent(String(orderId).trim());
            const tokenPart = token ? ('&token=' + encodeURIComponent(String(token).trim())) : '';
            const res = await phpApi('GET', 'orders.php?id=' + cleanId + tokenPart);
            return res.ok ? res.order : null;
        };
        Store.getUserOrders = async function () {
            if (!cache.user) return [];
            const res = await phpApi('GET', 'orders.php?scope=mine');
            return res.ok && Array.isArray(res.orders) ? res.orders : [];
        };
        Store.markOrderTransferSubmitted = function (orderId, token) {
            return phpApi('PATCH', 'orders.php', {
                action: 'confirm_transfer',
                orderId: orderId,
                token: token || ''
            });
        };
        Store.verifyOrderPayment = async function (orderId) {
            const res = await phpApi('PATCH', 'orders.php', { action: 'verify_payment', orderId: orderId });
            if (res.ok) notifyOtherTabs('orders');
            return res;
        };
        Store.updateOrderStatus = async function (orderId, status) {
            const res = await phpApi('PATCH', 'orders.php', { action: 'update_status', orderId: orderId, status: status });
            await refreshProducts();
            notifyOtherTabs('orders');
            return res;
        };
        Store.getAdminAnalytics = async function (year) {
            const y = parseInt(year, 10) || new Date().getFullYear();
            const res = await phpApi('GET', 'analytics.php?year=' + y, null);
            if (res.ok && res.analytics) return res.analytics;
            return { chartYear: y, totalRevenue: 0, totalProfit: 0, activeOrdersCount: 0, pendingOrdersCount: 0, awaitingPaymentCount: 0, totalItemsSold: 0, monthlyStats: [], soldProducts: [] };
        };

        // ==================== REVIEWS ====================
        Store.getAllReviews = function () { return cloneDeep(cache.reviews); };
        Store.getProductReviews = function (productId) {
            return cloneDeep(cache.reviews.filter(function (r) { return r.type === 'product' && r.productId === productId; }));
        };
        Store.getProductRatingStats = function (productId) {
            const list = cache.reviews.filter(function (r) { return r.type === 'product' && r.productId === productId; });
            const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
            if (!list.length) return { avgRating: 0, reviewCount: 0, distribution: distribution };
            let total = 0;
            list.forEach(function (r) {
                const s = Math.min(5, Math.max(1, Number(r.rating) || 5));
                total += s;
                distribution[s]++;
            });
            return { avgRating: Math.round((total / list.length) * 10) / 10, reviewCount: list.length, distribution: distribution };
        };
        Store.canUserReviewProduct = async function (userId, productId) {
            if (!userId) return { eligible: false, reason: 'not-logged-in' };
            return phpApi('GET', 'reviews.php?action=eligibility&type=product&productId=' + encodeURIComponent(productId));
        };
        Store.canUserReviewStore = async function (userId) {
            if (!userId) return { eligible: false, reason: 'not-logged-in' };
            return phpApi('GET', 'reviews.php?action=eligibility&type=store');
        };
        async function afterReview(res) {
            if (res.ok) {
                await Promise.all([refreshReviews(), refreshProducts()]);
                notifyOtherTabs('reviews');
            }
            return res;
        }
        Store.submitProductReview = async function (productId, rating, comment) {
            const res = await phpApi('POST', 'reviews.php', { type: 'product', productId: productId, rating: rating, comment: comment });
            return afterReview(res);
        };
        Store.submitStoreReview = async function (rating, comment) {
            const res = await phpApi('POST', 'reviews.php', { type: 'store', rating: rating, comment: comment });
            return afterReview(res);
        };
        Store.deleteReview = async function (reviewId) {
            const q = '?id=' + encodeURIComponent(reviewId);
            const res = await phpApi('DELETE', 'reviews.php' + q, null);
            return afterReview(res);
        };

        // ==================== CONTACTS ====================
        Store.submitContact = function (payload) { return phpApi('POST', 'contacts.php', payload); };
        Store.getContacts = async function () {
            const res = await phpApi('GET', 'contacts.php', null);
            return res.ok && Array.isArray(res.contacts) ? res.contacts : [];
        };
        Store.updateContactStatus = function (id, status) {
            return phpApi('PATCH', 'contacts.php', { id: id, status: status });
        };
        Store.deleteContact = function (id) {
            const q = '?id=' + encodeURIComponent(id);
            return phpApi('DELETE', 'contacts.php' + q, null);
        };
    }

    function showOfflineNotice(errText) {
        const renderBar = function () {
            const bar = document.createElement('div');
            bar.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:9999;background:#fef3c7;color:#92400e;border:1px solid #f59e0b;padding:8px 12px;border-radius:8px;font-size:12.5px;max-width:380px;box-shadow:0 4px 14px rgba(0,0,0,.12)';
            bar.textContent = '⚠ Chế độ offline: chưa kết nối được PHP/MySQL (' + (errText || '') + ')';
            document.body.appendChild(bar);
            setTimeout(function () { bar.remove(); }, 9000);
        };
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', renderBar);
        } else {
            renderBar();
        }
    }

    // Khởi tạo giá trị mặc định đồng bộ để không có lỗi undefined trước khi bootstrap xong
    global.TechZoneApiMode = buildApiModeObject(false, 'initializing');

    if (syncChannel) {
        syncChannel.onmessage = async function (ev) {
            if (!global.TechZoneApiMode || !global.TechZoneApiMode.enabled) return;
            const topic = ev && ev.data ? ev.data.topic : 'all';
            try {
                if (topic === 'cart') {
                    await refreshCart();
                } else if (topic === 'products') {
                    await refreshProducts();
                } else if (topic === 'reviews') {
                    await Promise.all([refreshReviews(), refreshProducts()]);
                } else if (topic === 'settings') {
                    await refreshSettings();
                } else {
                    await loadBootstrap();
                }
                global.dispatchEvent(new CustomEvent('techzone:synced', { detail: { topic: topic } }));
            } catch (e) { /* ignore */ }
        };
    }

    // ==================== KHỞI CHẠY BOOTSTRAP BẤT ĐỒNG BỘ ====================
    global.TechZoneApiReady = (async function initApiBridge() {
        if (!/^https?:$/i.test(global.location.protocol)) {
            global.TechZoneApiMode = buildApiModeObject(false, 'file-protocol');
            return global.TechZoneApiMode;
        }

        const boot = await loadBootstrap();
        if (!boot.ok) {
            global.TechZoneApiMode = buildApiModeObject(false, boot.error || 'api-unreachable');
            console.warn('[T-ZONE] Không kết nối được API PHP/MySQL, chạy chế độ offline:', boot.error);
            showOfflineNotice(boot.error);
            return global.TechZoneApiMode;
        }

        installStoreOverrides();
        global.TechZoneApiMode = buildApiModeObject(true, '');
        return global.TechZoneApiMode;
    })();
})(window);
