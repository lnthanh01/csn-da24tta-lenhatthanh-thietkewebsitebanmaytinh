/* ==========================================================================
   T-ZONE - XỬ LÝ TƯƠNG TÁC TOÀN CỤC (SCRIPT.JS)
   Trang chủ, Bộ lọc sản phẩm, Chi tiết sản phẩm, Đánh giá thật,
   Header User Menu, Cart Badge & Toast Notification.
   ========================================================================== */

(function () {
    'use strict';

    // ==================== PATH & FORMAT HELPERS ====================
    const isSubPage = Boolean(document.querySelector('link[href*="../css/"]')) ||
        /(^|[\\/])html[\\/]/.test(window.location.pathname);
    const assetPrefix = isSubPage ? '../' : '';
    const pagePrefix = isSubPage ? '' : 'html/';

    function getAssetUrl(relativePath) {
        if (!relativePath) return assetPrefix + 'assets/logo.png';
        if (/^(https?:|data:|blob:|\/)/i.test(relativePath)) return relativePath;
        if (relativePath.indexOf('../') === 0) return relativePath;
        return assetPrefix + relativePath;
    }

    function getPageUrl(pageName) {
        return pagePrefix + pageName;
    }

    function getDetailUrl(productId) {
        return pagePrefix + 'chi-tiet.html?id=' + encodeURIComponent(productId);
    }

    function getListingUrl(params) {
        const query = params ? '?' + params : '';
        return pagePrefix + 'san-pham.html' + query;
    }

    function formatVND(amount) {
        return Number(amount || 0).toLocaleString('vi-VN') + '₫';
    }

    function formatDateVN(isoString) {
        if (!isoString) return '';
        const dt = new Date(isoString);
        if (isNaN(dt.getTime())) return '';
        return dt.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }

    function calcDiscount(price, oldPrice) {
        if (!oldPrice || oldPrice <= price) return 0;
        return Math.round(((oldPrice - price) / oldPrice) * 100);
    }

    function escapeHtml(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function normalizeSearchText(str) {
        return String(str === undefined || str === null ? '' : str)
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D')
            .toLowerCase()
            .trim();
    }

    function sanitizeHtml(html) {
        const raw = String(html || '');
        if (!raw) return '';
        try {
            const doc = new DOMParser().parseFromString(raw, 'text/html');
            const blockedTags = doc.querySelectorAll('script, iframe, object, embed, link, meta, style, base, form');
            blockedTags.forEach(function (el) {
                if (el.parentNode) el.parentNode.removeChild(el);
            });
            doc.body.querySelectorAll('*').forEach(function (el) {
                Array.from(el.attributes).forEach(function (attr) {
                    const name = attr.name.toLowerCase();
                    const val = attr.value.trim().toLowerCase();
                    if (name.indexOf('on') === 0 || (name === 'href' || name === 'src') && /^javascript:/i.test(val)) {
                        el.removeAttribute(attr.name);
                    }
                });
            });
            return doc.body.innerHTML;
        } catch (err) {
            return escapeHtml(raw);
        }
    }

    // ==================== TOAST NOTIFICATION ====================
    function showToast(message, type) {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }

        const kind = type || 'info';
        let iconClass = 'fa-circle-info';
        if (kind === 'success') iconClass = 'fa-circle-check';
        else if (kind === 'error') iconClass = 'fa-circle-exclamation';

        const toast = document.createElement('div');
        toast.className = 'toast-item toast-' + kind;
        toast.innerHTML =
            '<i class="fa-solid ' + iconClass + '"></i>' +
            '<span style="flex:1">' + escapeHtml(message) + '</span>';

        container.appendChild(toast);

        setTimeout(function () {
            toast.classList.add('toast-fadeout');
            setTimeout(function () {
                if (toast.parentNode) toast.parentNode.removeChild(toast);
            }, 350);
        }, 3200);
    }

    // ==================== CART BADGE & HEADER USER ====================
    function updateCartBadge() {
        if (!window.TechZoneStore) return;
        const count = TechZoneStore.getCartCount();
        document.querySelectorAll('.cart-badge').forEach(function (badge) {
            badge.textContent = String(count);
            badge.style.display = count > 0 ? 'flex' : 'none';
        });
    }

    function renderHeaderUserAction() {
        const userActionSlot = document.getElementById('header-user-action');
        if (!userActionSlot || !window.TechZoneStore) return;

        const user = TechZoneStore.getCurrentUser();
        if (!user) {
            userActionSlot.innerHTML =
                '<a href="' + getPageUrl('dang-nhap.html') + '" class="action-item" title="Đăng nhập / Đăng ký tài khoản">' +
                '  <div class="action-icon"><i class="fa-solid fa-user"></i></div>' +
                '  <div class="action-text"><span>Tài khoản</span><span>Đăng nhập</span></div>' +
                '</a>';
            return;
        }

        const initial = (user.fullName || 'U').trim().charAt(0).toUpperCase();
        const roleLabel = user.role === 'admin' ? 'Quản trị viên' : 'Thành viên';
        const adminMenuItem = user.role === 'admin'
            ? '<a href="' + getPageUrl('admin.html') + '" class="user-dropdown-item"><i class="fa-solid fa-gauge-high"></i> Trang Quản Trị</a>'
            : '';

        userActionSlot.innerHTML =
            '<div class="header-user-menu">' +
            '  <button type="button" class="action-item user-menu-trigger" aria-expanded="false">' +
            '    <div class="action-icon user-avatar-mini">' + escapeHtml(initial) + '</div>' +
            '    <div class="action-text">' +
            '      <span>' + escapeHtml(roleLabel) + '</span>' +
            '      <span>' + escapeHtml(user.fullName) + ' <i class="fa-solid fa-chevron-down" style="font-size:10px;margin-left:3px;"></i></span>' +
            '    </div>' +
            '  </button>' +
            '  <div class="user-dropdown">' +
            '    <div class="user-dropdown-header">' +
            '      <strong>' + escapeHtml(user.fullName) + '</strong>' +
            '      <small>' + escapeHtml(user.email) + '</small>' +
            '    </div>' +
            '    <a href="' + getPageUrl('dang-nhap.html') + '" class="user-dropdown-item"><i class="fa-solid fa-id-card"></i> Hồ sơ &amp; Đơn hàng</a>' +
                 adminMenuItem +
            '    <a href="' + getPageUrl('gio-hang.html') + '" class="user-dropdown-item"><i class="fa-solid fa-cart-shopping"></i> Giỏ hàng của tôi</a>' +
            '    <button type="button" class="user-dropdown-item user-logout-btn" id="btn-header-logout"><i class="fa-solid fa-right-from-bracket"></i> Đăng xuất</button>' +
            '  </div>' +
            '</div>';

        const trigger = userActionSlot.querySelector('.user-menu-trigger');
        const menuWrap = userActionSlot.querySelector('.header-user-menu');
        const logoutBtn = document.getElementById('btn-header-logout');

        if (trigger && menuWrap) {
            trigger.addEventListener('click', function (e) {
                e.stopPropagation();
                menuWrap.classList.toggle('open');
                trigger.setAttribute('aria-expanded', menuWrap.classList.contains('open') ? 'true' : 'false');
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', async function () {
                await TechZoneStore.logout();
                showToast('Đã đăng xuất khỏi tài khoản.', 'info');
                renderHeaderUserAction();
                updateCartBadge();
                setTimeout(function () {
                    window.location.reload();
                }, 400);
            });
        }
    }

    // ==================== CROSS-TAB REALTIME SYNC ====================
    const syncListeners = [];

    function onSync(callback) {
        if (typeof callback === 'function') {
            syncListeners.push(callback);
        }
    }

    function notifySyncListeners() {
        renderHeaderUserAction();
        updateCartBadge();
        syncListeners.forEach(function (cb) {
            try { cb(); } catch (e) { /* ignore listener errors */ }
        });
    }

    function initCrossTabSync() {
        window.addEventListener('storage', function (e) {
            if (!e.key || e.key.indexOf('techzone_') === 0) {
                notifySyncListeners();
            }
        });
        window.addEventListener('techzone:synced', function () {
            notifySyncListeners();
        });
    }

    function getSiteSettings() {
        if (window.TechZoneStore && typeof TechZoneStore.getSiteSettings === 'function') {
            return TechZoneStore.getSiteSettings();
        }
        return {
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
            promoDesc2: 'Tặng ngay gói tản nhiệt nước AIO ARGB 360 trị giá 2.500.000₫'
        };
    }

    function applySiteSettings() {
        const s = getSiteSettings();
        const siteName = s.siteName || 'T-ZONE';
        const phoneDigits = String(s.phone || '').replace(/[^0-9+]/g, '');
        const logoSrc = getAssetUrl(s.logoUrl);

        // Favicon & Document title
        const faviconEl = document.querySelector('link[rel="icon"]');
        if (faviconEl) faviconEl.href = logoSrc;

        if (!document.documentElement.dataset.origTitle) {
            document.documentElement.dataset.origTitle = document.title;
        }
        const origTitle = document.documentElement.dataset.origTitle;
        if (!isSubPage && /^T-ZONE\s*-/i.test(origTitle)) {
            document.title = siteName + ' - ' + s.siteTitleSuffix;
        } else {
            document.title = origTitle.replace(/T-ZONE/g, siteName);
        }

        // Header logo & hotline
        document.querySelectorAll('.logo-link').forEach(function (link) {
            link.title = siteName + ' - Thế giới máy tính & Laptop';
            const img = link.querySelector('img');
            if (img) {
                img.src = logoSrc;
                img.alt = siteName + ' Logo';
            }
        });
        document.querySelectorAll('.header-actions a.action-item[href^="tel:"]').forEach(function (telLink) {
            if (phoneDigits) telLink.href = 'tel:' + phoneDigits;
            const spans = telLink.querySelectorAll('.action-text span');
            if (spans.length >= 2) spans[1].textContent = s.phone;
        });

        // Footer branding & contact info
        const footerLogo = document.querySelector('.footer-about img');
        if (footerLogo) {
            footerLogo.src = logoSrc;
            footerLogo.alt = siteName;
        }
        const footerDescEl = document.querySelector('.footer-about > p');
        if (footerDescEl) {
            footerDescEl.textContent = s.footerDesc;
        }
        document.querySelectorAll('.footer-contact-list li').forEach(function (li) {
            if (li.querySelector('.fa-location-dot')) {
                li.innerHTML = '<i class="fa-solid fa-location-dot"></i> Showroom : ' + escapeHtml(s.address);
            } else if (li.querySelector('.fa-phone')) {
                li.innerHTML = '<i class="fa-solid fa-phone"></i> Hotline bán hàng: ' + escapeHtml(s.phone);
            } else if (li.querySelector('.fa-envelope')) {
                li.innerHTML = '<i class="fa-solid fa-envelope"></i> Email: ' + escapeHtml(s.email);
            }
        });
        document.querySelectorAll('.footer-links a[href*="gioi-thieu.html"]').forEach(function (a) {
            a.textContent = 'Giới Thiệu Về ' + siteName;
        });

        // Home page banners & hero copy
        const heroBg = document.querySelector('.hero-main-slide .hero-slide-bg');
        if (heroBg) {
            heroBg.src = getAssetUrl(s.heroBannerUrl);
            heroBg.alt = siteName + ' Hero Banner';
        }
        const heroTag = document.querySelector('.hero-main-slide .hero-tag');
        if (heroTag) heroTag.textContent = s.heroTag;
        const heroTitle = document.querySelector('.hero-main-slide .hero-title');
        if (heroTitle) {
            const defaultHeroTitle = (window.TechZoneStore && TechZoneStore.DEFAULT_SITE_SETTINGS)
                ? TechZoneStore.DEFAULT_SITE_SETTINGS.heroTitle
                : 'Đỉnh Cao Sức Mạnh PC & Laptop AI';
            if (s.heroTitle === defaultHeroTitle) {
                heroTitle.innerHTML = 'Đỉnh Cao Sức Mạnh <span>PC &amp; Laptop AI</span>';
            } else {
                heroTitle.textContent = s.heroTitle;
            }
        }
        const heroDesc = document.querySelector('.hero-main-slide .hero-desc');
        if (heroDesc) heroDesc.textContent = s.heroDesc;

        const sideCards = document.querySelectorAll('.hero-side-banners .side-banner-card');
        if (sideCards[0]) {
            const img0 = sideCards[0].querySelector('.side-banner-bg');
            const h4_0 = sideCards[0].querySelector('h4');
            const p0 = sideCards[0].querySelector('p');
            if (img0) img0.src = getAssetUrl(s.promoBanner1Url);
            if (h4_0) h4_0.textContent = s.promoTitle1;
            if (p0) p0.textContent = s.promoDesc1;
        }
        if (sideCards[1]) {
            const img1 = sideCards[1].querySelector('.side-banner-bg');
            const h4_1 = sideCards[1].querySelector('h4');
            const p1 = sideCards[1].querySelector('p');
            if (img1) img1.src = getAssetUrl(s.promoBanner2Url);
            if (h4_1) h4_1.textContent = s.promoTitle2;
            if (p1) p1.textContent = s.promoDesc2;
        }
        const promoStripP = document.querySelector('.promo-banner-content p');
        if (promoStripP) {
            if (!promoStripP.dataset.origText) promoStripP.dataset.origText = promoStripP.textContent;
            promoStripP.textContent = promoStripP.dataset.origText.replace(/T-ZONE/g, siteName);
        }

        // About page (gioi-thieu.html)
        const aboutWrapper = document.getElementById('about-page-wrapper');
        if (aboutWrapper) {
            const aboutBc = document.querySelector('.breadcrumb-current');
            if (aboutBc) aboutBc.textContent = 'Giới thiệu ' + siteName;
            const aboutTag = aboutWrapper.querySelector('.about-highlights-head .hero-tag');
            if (aboutTag) aboutTag.textContent = siteName.toUpperCase() + ' STORE & EXPERIENCE';
            const aboutH1 = aboutWrapper.querySelector('.about-highlights-head h1');
            if (aboutH1) aboutH1.textContent = 'HÌNH ẢNH ĐIỂM NHẤN CỬA HÀNG ' + siteName.toUpperCase();
            const aboutArtH2 = aboutWrapper.querySelector('.related-articles-col h2');
            if (aboutArtH2) {
                aboutArtH2.innerHTML = '<i class="fa-solid fa-newspaper" style="color: var(--primary);"></i> Bài Viết Liên Quan Về ' + escapeHtml(siteName);
            }
            const aboutAddr = aboutWrapper.querySelector('.about-feature-overlay p');
            if (aboutAddr) aboutAddr.textContent = 'Showroom: ' + s.address + '.';
        }

        // Contact page (lien-he.html)
        const contactWrapper = document.getElementById('contact-page-wrapper');
        if (contactWrapper) {
            const contactH1 = contactWrapper.querySelector('.contact-banner h1');
            if (contactH1) contactH1.textContent = 'LIÊN HỆ & HỖ TRỢ KỸ THUẬT ' + siteName.toUpperCase();
            const contactCallBtn = contactWrapper.querySelector('.contact-banner a[href^="tel:"]');
            if (contactCallBtn) {
                if (phoneDigits) contactCallBtn.href = 'tel:' + phoneDigits;
                contactCallBtn.innerHTML = '<i class="fa-solid fa-phone-volume"></i> Gọi ' + escapeHtml(s.phone) + ' ngay';
            }
            const infoCards = contactWrapper.querySelectorAll('.contact-info-card');
            if (infoCards[0]) {
                const pShowroom = infoCards[0].querySelector('p');
                if (pShowroom) pShowroom.innerHTML = '<strong>Showroom:</strong> ' + escapeHtml(s.address);
            }
            if (infoCards[1]) {
                const telA = infoCards[1].querySelector('a[href^="tel:"]');
                const mailA = infoCards[1].querySelector('a[href^="mailto:"]');
                if (telA) {
                    if (phoneDigits) telA.href = 'tel:' + phoneDigits;
                    telA.textContent = s.phone;
                }
                if (mailA) {
                    mailA.href = 'mailto:' + s.email;
                    mailA.textContent = s.email;
                }
            }
            if (infoCards[2]) {
                const pHours = infoCards[2].querySelector('p');
                if (pHours) pHours.innerHTML = '<strong>Thứ 2 – Chủ nhật:</strong> ' + escapeHtml(s.workingHours);
            }
            const mapIframe = document.getElementById('store-map-iframe');
            const defaultAddr = window.TechZoneStore && TechZoneStore.DEFAULT_SITE_SETTINGS ? TechZoneStore.DEFAULT_SITE_SETTINGS.address : '';
            if (mapIframe && s.address) {
                mapIframe.src = s.address === defaultAddr
                    ? 'https://maps.google.com/maps?q=Nguyen%20Thien%20Thanh%20Tra%20Vinh&t=&z=15&ie=UTF8&iwloc=&output=embed'
                    : 'https://maps.google.com/maps?q=' + encodeURIComponent(s.address) + '&t=&z=15&ie=UTF8&iwloc=&output=embed';
            }
            contactWrapper.querySelectorAll('.warranty-policy-box p').forEach(function (p) {
                if (!p.dataset.origText) p.dataset.origText = p.textContent;
                p.textContent = p.dataset.origText.replace(/T-ZONE/g, siteName);
            });
        }

        // QR Payment page (thanh-toan-qr.html)
        const qrWrapper = document.getElementById('qr-payment-page-wrapper');
        if (qrWrapper) {
            const bankCode = s.bankCode || 'ACB';
            document.title = 'Thanh Toán Quét Mã QR ' + bankCode + ' - ' + siteName;
            const qrBc = document.querySelector('.breadcrumb-current');
            if (qrBc) qrBc.textContent = 'Quét mã QR chuyển khoản ' + bankCode;
            const qrH1 = qrWrapper.querySelector('.page-heading');
            if (qrH1) {
                qrH1.innerHTML = '<i class="fa-solid fa-qrcode" style="color: var(--primary);"></i> THANH TOÁN CHUYỂN KHOẢN QR NGÂN HÀNG ' + escapeHtml(bankCode);
            }
        }
    }

    // ==================== GLOBAL HEADER ====================
    function initGlobalUI() {
        const headerMain = document.querySelector('.header-main');
        if (headerMain) {
            window.addEventListener('scroll', function () {
                if (window.scrollY > 20) {
                    headerMain.classList.add('scrolled');
                } else {
                    headerMain.classList.remove('scrolled');
                }
            });
        }

        const toggleBtn = document.querySelector('.mobile-menu-toggle');
        const navMenu = document.querySelector('.nav-menu');
        if (toggleBtn && navMenu) {
            toggleBtn.addEventListener('click', function () {
                navMenu.classList.toggle('active');
            });
        }

        document.addEventListener('click', function (e) {
            document.querySelectorAll('.header-user-menu.open').forEach(function (menuWrap) {
                if (!menuWrap.contains(e.target)) {
                    menuWrap.classList.remove('open');
                    const trig = menuWrap.querySelector('.user-menu-trigger');
                    if (trig) trig.setAttribute('aria-expanded', 'false');
                }
            });
        });

        applySiteSettings();
        renderHeaderUserAction();
        updateCartBadge();
        onSync(applySiteSettings);
    }

    // ==================== PRODUCT CARD TEMPLATE ====================
    function renderBadgeHtml(product) {
        const badges = [];
        if (product.stock <= 0) {
            badges.push('<span class="product-badge badge-out-of-stock">HẾT HÀNG</span>');
        } else if (product.badge === 'hot') {
            badges.push('<span class="product-badge badge-hot">HOT</span>');
        } else if (product.badge === 'sale') {
            badges.push('<span class="product-badge badge-sale">SALE</span>');
        } else if (product.badge === 'new') {
            badges.push('<span class="product-badge badge-new">MỚI</span>');
        }

        const discount = calcDiscount(product.price, product.oldPrice);
        if (discount > 0 && product.stock > 0) {
            badges.push('<span class="product-badge badge-discount">-' + discount + '%</span>');
        }
        return badges.join('');
    }

    function renderStarsHtml(rating, reviewCount) {
        if (!reviewCount || reviewCount <= 0) {
            let emptyHtml = '';
            for (let i = 0; i < 5; i++) {
                emptyHtml += '<i class="fa-regular fa-star" style="color:#cbd5e1;"></i>';
            }
            return emptyHtml;
        }

        let html = '';
        for (let i = 1; i <= 5; i++) {
            if (rating >= i - 0.25) {
                html += '<i class="fa-solid fa-star"></i>';
            } else if (rating >= i - 0.75) {
                html += '<i class="fa-solid fa-star-half-stroke"></i>';
            } else {
                html += '<i class="fa-regular fa-star"></i>';
            }
        }
        return html;
    }

    function renderProductCard(product) {
        const detailUrl = getDetailUrl(product.id);
        const avatarPath = window.TechZoneStore
            ? TechZoneStore.getProductAvatar(product)
            : (product.images && product.images[0]);
        const imgSrc = getAssetUrl(avatarPath);
        const oldPriceHtml = product.oldPrice > product.price
            ? '<span class="price-old">' + formatVND(product.oldPrice) + '</span>'
            : '';

        const ratingText = product.reviewCount > 0
            ? product.rating.toFixed(1) + ' (' + product.reviewCount + ' đánh giá)'
            : 'Chưa có đánh giá';

        const stockClass = product.stock <= 0 ? 'out' : (product.stock <= 5 ? 'low' : 'ok');
        const stockText = product.stock <= 0
            ? 'Tạm hết hàng'
            : (product.stock <= 5 ? 'Chỉ còn ' + product.stock + ' sp' : 'Còn ' + product.stock + ' sp');

        const addBtnHtml = product.stock <= 0
            ? '<button type="button" class="btn-add-cart" disabled title="Sản phẩm hiện đang hết hàng">' +
              '  <i class="fa-solid fa-ban"></i> Hết hàng' +
              '</button>'
            : '<button type="button" class="btn-add-cart" data-add-cart="' + escapeHtml(product.id) + '">' +
              '  <i class="fa-solid fa-cart-plus"></i> Thêm vào giỏ' +
              '</button>';

        return (
            '<article class="product-card' + (product.stock <= 0 ? ' is-out-of-stock' : '') + '">' +
            '  <div class="card-badges">' + renderBadgeHtml(product) + '</div>' +
            '  <a href="' + detailUrl + '" class="product-img-box">' +
            '    <img src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(product.name) + '" loading="lazy">' +
            '  </a>' +
            '  <div class="product-info">' +
            '    <div class="product-brand-row">' +
            '      <span class="product-brand">' + escapeHtml(product.brand) + '</span>' +
            '      <span class="product-stock-pill ' + stockClass + '">' + stockText + '</span>' +
            '    </div>' +
            '    <h3 class="product-name">' +
            '      <a href="' + detailUrl + '">' + escapeHtml(product.name) + '</a>' +
            '    </h3>' +
            '    <div class="product-specs-summary" title="' + escapeHtml(product.specsSummary) + '">' +
                   escapeHtml(product.specsSummary) +
            '    </div>' +
            '    <div class="product-pricing">' +
            '      <span class="price-current">' + formatVND(product.price) + '</span>' +
                   oldPriceHtml +
            '    </div>' +
            '    <div class="product-rating">' +
                   renderStarsHtml(product.rating, product.reviewCount) +
            '      <span class="rating-count">' + ratingText + '</span>' +
            '    </div>' +
            '    <div class="product-actions">' +
                   addBtnHtml +
            '      <a href="' + detailUrl + '" class="btn-view-detail" title="Xem chi tiết">Chi tiết</a>' +
            '    </div>' +
            '  </div>' +
            '</article>'
        );
    }

    // Delegate "Thêm vào giỏ" clicks on product cards
    document.addEventListener('click', async function (e) {
        const btn = e.target.closest('[data-add-cart]');
        if (!btn || btn.disabled) return;
        const productId = btn.getAttribute('data-add-cart');
        if (!productId || !window.TechZoneStore) return;

        btn.disabled = true;
        try {
            const product = TechZoneStore.getProductById(productId);
            const defaultConfig = product && product.configs && product.configs[0] ? product.configs[0].label : 'Tiêu chuẩn';
            const res = await TechZoneStore.addToCart(productId, defaultConfig, 1);

            if (res && res.ok) {
                updateCartBadge();
                const prodName = (res.product && res.product.name) || (product && product.name) || 'sản phẩm';
                showToast('Đã thêm "' + prodName + '" vào giỏ hàng!', 'success');
            } else {
                showToast((res && res.error) || 'Không thể thêm vào giỏ hàng.', 'error');
            }
        } finally {
            btn.disabled = false;
        }
    });

    // ==================== TRANG CHỦ (INDEX.HTML) ====================
    function renderHomeTestimonials() {
        const container = document.getElementById('home-testimonials-container');
        if (!container || !window.TechZoneStore) return;

        const reviews = TechZoneStore.getAllReviews();
        if (reviews.length === 0) {
            container.innerHTML =
                '<div class="empty-reviews-card">' +
                '  <div class="empty-reviews-icon"><i class="fa-regular fa-comment-dots"></i></div>' +
                '  <div>' +
                '    <h4>Chưa có đánh giá thực tế từ khách hàng</h4>' +
                '    <p>T-ZONE chỉ hiển thị đánh giá thật từ những khách hàng đã đăng nhập và mua sản phẩm thành công. Hãy mua sắm và trở thành người đầu tiên chia sẻ cảm nhận!</p>' +
                '  </div>' +
                '  <a href="' + getPageUrl('san-pham.html') + '" class="btn btn-primary" style="padding: 10px 18px; font-size: 13.5px;">Khám phá sản phẩm</a>' +
                '</div>';
            return;
        }

        container.innerHTML = reviews.slice(0, 6).map(function (r) {
            const siteName = getSiteSettings().siteName || 'T-ZONE';
            const initial = (r.userName || 'K').trim().charAt(0).toUpperCase();
            const targetTagHtml = r.productId
                ? '<a href="' + getDetailUrl(r.productId) + '#reviews-section" style="color:var(--primary);text-decoration:none;"><i class="fa-solid fa-laptop"></i> ' + escapeHtml(r.productName || siteName) + '</a>'
                : '<span><i class="fa-solid fa-store"></i> ' + escapeHtml(r.productName || siteName) + '</span>';
            return (
                '<div class="testimonial-card">' +
                '  <div class="testimonial-user">' +
                '    <div class="testimonial-avatar-badge">' + escapeHtml(initial) + '</div>' +
                '    <div class="testimonial-user-info">' +
                '      <h4>' + escapeHtml(r.userName) + '</h4>' +
                '      <p><span class="review-verified-badge"><i class="fa-solid fa-circle-check"></i> Đã mua hàng</span> &bull; ' + escapeHtml(formatDateVN(r.createdAt)) + '</p>' +
                '    </div>' +
                '  </div>' +
                '  <div class="stars" style="color: #eab308; font-size: 13px;">' +
                     renderStarsHtml(r.rating, 1) +
                '  </div>' +
                '  <p class="content">"' + escapeHtml(r.comment) + '"</p>' +
                '  <div style="font-size:12px;color:var(--primary);font-weight:600;margin-top:auto;">' +
                     targetTagHtml +
                '  </div>' +
                '</div>'
            );
        }).join('');
    }

    function initHomePage() {
        const flashContainer = document.getElementById('flash-sale-container');
        const featuredContainer = document.getElementById('featured-products-container');
        if (!flashContainer && !featuredContainer) return;

        let activeHomeCategory = 'all';

        // 1. Countdown Flash Sale (persisted deadline across reloads)
        const hoursEl = document.getElementById('timer-hours');
        const minsEl = document.getElementById('timer-minutes');
        const secsEl = document.getElementById('timer-seconds');
        if (hoursEl && minsEl && secsEl) {
            const DURATION_MS = (8 * 3600 + 45 * 60 + 20) * 1000;
            const END_KEY = 'techzone_flash_sale_end_v1';
            let endTime = 0;
            try {
                endTime = parseInt(localStorage.getItem(END_KEY) || '0', 10);
                if (!endTime || endTime <= Date.now()) {
                    endTime = Date.now() + DURATION_MS;
                    localStorage.setItem(END_KEY, String(endTime));
                }
            } catch (e) {
                endTime = Date.now() + DURATION_MS;
            }

            function tickCountdown() {
                let diffSec = Math.floor((endTime - Date.now()) / 1000);
                if (diffSec <= 0) {
                    endTime = Date.now() + DURATION_MS;
                    try { localStorage.setItem(END_KEY, String(endTime)); } catch (e) { /* ignore */ }
                    diffSec = Math.floor(DURATION_MS / 1000);
                }
                const h = Math.floor(diffSec / 3600);
                const m = Math.floor((diffSec % 3600) / 60);
                const s = diffSec % 60;
                hoursEl.textContent = String(h).padStart(2, '0');
                minsEl.textContent = String(m).padStart(2, '0');
                secsEl.textContent = String(s).padStart(2, '0');
            }
            tickCountdown();
            setInterval(tickCountdown, 1000);
        }

        function renderFeatured(category) {
            if (!featuredContainer) return;
            activeHomeCategory = category || 'all';
            const products = window.TechZoneStore ? TechZoneStore.getProducts() : [];
            let list = products;
            if (activeHomeCategory !== 'all') {
                list = products.filter(function (p) { return p.category === activeHomeCategory; });
            } else {
                const pickedIds = ['SP01', 'SP07', 'SP09', 'SP17', 'SP18', 'SP21', 'SP13', 'SP24'];
                const picked = pickedIds.map(function (id) {
                    return products.find(function (p) { return p.id === id; });
                }).filter(Boolean);
                const newProducts = products.filter(function (p) {
                    return pickedIds.indexOf(p.id) === -1;
                });
                list = newProducts.concat(picked);
            }
            featuredContainer.innerHTML = list.slice(0, 8).map(renderProductCard).join('');
        }

        function renderHomeGrids() {
            const products = window.TechZoneStore ? TechZoneStore.getProducts() : [];
            if (flashContainer) {
                const flashProducts = products.filter(function (p) { return p.flashSale; }).slice(0, 4);
                flashContainer.innerHTML = flashProducts.map(renderProductCard).join('');
            }
            renderFeatured(activeHomeCategory);
            renderHomeTestimonials();
        }

        document.querySelectorAll('.index-tab-btn').forEach(function (tabBtn) {
            tabBtn.addEventListener('click', function () {
                document.querySelectorAll('.index-tab-btn').forEach(function (b) {
                    b.classList.remove('active');
                });
                tabBtn.classList.add('active');
                renderFeatured(tabBtn.getAttribute('data-category'));
            });
        });

        renderHomeGrids();
        onSync(renderHomeGrids);
    }

    // ==================== TRANG DANH SÁCH SẢN PHẨM (SAN-PHAM.HTML) ====================
    function initProductListingPage() {
        const listingContainer = document.getElementById('products-listing-container');
        if (!listingContainer) return;

        const searchInput = document.getElementById('filter-search-input');
        const sortSelect = document.getElementById('filter-sort-select');
        const countDisplay = document.getElementById('product-count-display');
        const resetBtn = document.getElementById('btn-reset-filters');
        const heroTitleEl = document.getElementById('listing-hero-title');
        const breadcrumbCurrentEl = document.getElementById('listing-breadcrumb-current');
        const subcatBarEl = document.getElementById('listing-subcat-bar');
        const paginationEl = document.getElementById('products-pagination');
        const PAGE_LIMIT = 12;
        let currentPage = 1;
        let requestSeq = 0;

        function resolveListingParams(rawCat, rawSub) {
            const tree = typeof CATEGORY_TREE !== 'undefined' ? CATEGORY_TREE : [];
            const legacyMap = typeof LEGACY_CATEGORY_MAP !== 'undefined' ? LEGACY_CATEGORY_MAP : {};
            const cat = String(rawCat || 'all').trim();
            const sub = String(rawSub || '').trim();

            if (cat === 'all' || !cat) {
                if (sub) {
                    for (let i = 0; i < tree.length; i++) {
                        if (tree[i].children.some(function (c) { return c.id === sub; })) {
                            return { cat: tree[i].id, sub: sub };
                        }
                    }
                }
                return { cat: 'all', sub: '' };
            }

            if (legacyMap[cat]) {
                return { cat: legacyMap[cat].category, sub: sub || legacyMap[cat].subCategory || '' };
            }

            for (let i = 0; i < tree.length; i++) {
                if (tree[i].children.some(function (c) { return c.id === cat; })) {
                    return { cat: tree[i].id, sub: cat };
                }
            }

            const parent = tree.find(function (c) { return c.id === cat; });
            if (parent) {
                const validSub = parent.children.some(function (c) { return c.id === sub; }) ? sub : '';
                return { cat: parent.id, sub: validSub };
            }

            return { cat: 'all', sub: '' };
        }

        function setRadioValue(name, value) {
            document.querySelectorAll('input[name="' + name + '"]').forEach(function (el) {
                if (el.value === value) el.checked = true;
            });
        }

        function clearRadioGroup(name) {
            document.querySelectorAll('input[name="' + name + '"]').forEach(function (el) {
                el.checked = false;
            });
        }

        function getRadioValue(name, fallbackValue) {
            const checked = document.querySelector('input[name="' + name + '"]:checked');
            return checked ? checked.value : (fallbackValue !== undefined ? fallbackValue : 'all');
        }

        const params = new URLSearchParams(window.location.search);
        const resolvedInit = resolveListingParams(params.get('category') || 'all', params.get('sub') || '');
        const initComp = params.get('component') || 'all';
        const initBrand = params.get('brand') || 'all';
        const initPrice = params.get('price') || 'all';
        const initSearch = params.get('search') || params.get('q') || '';
        currentPage = Math.max(1, parseInt(params.get('page'), 10) || 1);

        setRadioValue('filter-category', resolvedInit.cat);
        if (resolvedInit.sub) {
            setRadioValue('filter-sub', resolvedInit.sub);
        } else {
            clearRadioGroup('filter-sub');
        }
        setRadioValue('filter-component', initComp);
        setRadioValue('filter-brand', initBrand);
        setRadioValue('filter-price', initPrice);
        if (searchInput && initSearch) {
            searchInput.value = initSearch;
        }

        function updateHeading(category, subCategory) {
            const parentLabel = CATEGORY_LABELS[category] || CATEGORY_LABELS.all;
            const subLabel = subCategory ? (CATEGORY_LABELS[subCategory] || '') : '';
            const displayLabel = subLabel ? (parentLabel + ' • ' + subLabel) : parentLabel;

            if (breadcrumbCurrentEl) breadcrumbCurrentEl.textContent = displayLabel;
            if (heroTitleEl) {
                const siteName = getSiteSettings().siteName || 'T-ZONE';
                heroTitleEl.textContent = category === 'all'
                    ? 'Hệ Thống Sản Phẩm Máy Tính & Laptop Chính Hãng'
                    : (subLabel || parentLabel) + ' Chính Hãng ' + siteName;
            }

            document.querySelectorAll('.cat-tree-group').forEach(function (grp) {
                grp.classList.toggle('is-active', grp.getAttribute('data-tree-cat') === category);
            });
        }

        function renderSubcatQuickBar(selectedCat, selectedSub) {
            if (!subcatBarEl || typeof CATEGORY_TREE === 'undefined') return;

            if (selectedCat === 'all') {
                subcatBarEl.innerHTML =
                    '<button type="button" class="subcat-pill active" data-quick-cat="all" data-quick-sub="">Tất cả danh mục</button>' +
                    CATEGORY_TREE.map(function (cat) {
                        return '<button type="button" class="subcat-pill" data-quick-cat="' + escapeHtml(cat.id) + '" data-quick-sub="">' +
                            '<i class="fa-solid ' + escapeHtml(cat.icon) + '"></i> ' + escapeHtml(cat.label) +
                            '</button>';
                    }).join('');
            } else {
                const group = CATEGORY_TREE.find(function (c) { return c.id === selectedCat; });
                if (!group) {
                    subcatBarEl.innerHTML = '';
                    return;
                }
                subcatBarEl.innerHTML =
                    '<button type="button" class="subcat-pill' + (!selectedSub ? ' active' : '') + '" data-quick-cat="' + escapeHtml(group.id) + '" data-quick-sub="">' +
                    'Tất cả ' + escapeHtml(group.shortLabel || group.label) +
                    '</button>' +
                    group.children.map(function (sub) {
                        return '<button type="button" class="subcat-pill' + (selectedSub === sub.id ? ' active' : '') + '" data-quick-cat="' + escapeHtml(group.id) + '" data-quick-sub="' + escapeHtml(sub.id) + '">' +
                            escapeHtml(sub.label) +
                            '</button>';
                    }).join('');
            }

            subcatBarEl.querySelectorAll('[data-quick-cat]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const targetCat = btn.getAttribute('data-quick-cat');
                    const targetSub = btn.getAttribute('data-quick-sub');
                    setRadioValue('filter-category', targetCat);
                    if (targetSub) {
                        setRadioValue('filter-sub', targetSub);
                    } else {
                        clearRadioGroup('filter-sub');
                    }
                    applyFilters(1);
                });
            });
        }

        function renderPaginationBar(pagination) {
            if (!paginationEl) return;
            if (!pagination || pagination.total <= 0) {
                paginationEl.innerHTML = '';
                return;
            }
            const page = pagination.page || 1;
            const totalPages = pagination.totalPages || 1;
            const total = pagination.total || 0;
            const limit = pagination.limit || PAGE_LIMIT;
            const fromIdx = (page - 1) * limit + 1;
            const toIdx = Math.min(total, page * limit);

            if (totalPages <= 1) {
                paginationEl.innerHTML =
                    '<span class="pagination-meta">Hiển thị toàn bộ ' + total + ' sản phẩm phù hợp (Trang 1 / 1)</span>';
                return;
            }

            const pagesToShow = [];
            for (let p = 1; p <= totalPages; p++) {
                if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) {
                    pagesToShow.push(p);
                } else if (pagesToShow[pagesToShow.length - 1] !== '...') {
                    pagesToShow.push('...');
                }
            }

            const btnsHtml =
                '<button type="button" class="page-btn" data-go-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '><i class="fa-solid fa-chevron-left"></i> Trước</button>' +
                pagesToShow.map(function (item) {
                    if (item === '...') {
                        return '<span class="page-ellipsis">...</span>';
                    }
                    return '<button type="button" class="page-btn' + (item === page ? ' active' : '') + '" data-go-page="' + item + '">' + item + '</button>';
                }).join('') +
                '<button type="button" class="page-btn" data-go-page="' + (page + 1) + '"' + (page >= totalPages ? ' disabled' : '') + '>Sau <i class="fa-solid fa-chevron-right"></i></button>';

            paginationEl.innerHTML =
                '<span class="pagination-meta">Hiển thị ' + fromIdx + '–' + toIdx + ' / ' + total + ' sản phẩm &bull; Trang ' + page + '/' + totalPages + '</span>' +
                '<div class="pagination-buttons">' + btnsHtml + '</div>';

            paginationEl.querySelectorAll('[data-go-page]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const target = parseInt(btn.getAttribute('data-go-page'), 10);
                    if (!isNaN(target) && target >= 1 && target <= totalPages && target !== page) {
                        applyFilters(target, true);
                    }
                });
            });
        }

        async function applyFilters(targetPage, scrollToTop) {
            if (typeof targetPage === 'number' && targetPage >= 1) {
                currentPage = targetPage;
            }
            const mySeq = ++requestSeq;
            const selectedCat = getRadioValue('filter-category', 'all');
            const selectedSub = selectedCat === 'all' ? '' : getRadioValue('filter-sub', '');
            const selectedComp = getRadioValue('filter-component', 'all');
            const selectedBrand = getRadioValue('filter-brand', 'all');
            const selectedPrice = getRadioValue('filter-price', 'all');
            const rawKeyword = searchInput ? searchInput.value.trim() : '';
            const sortBy = sortSelect ? sortSelect.value : 'default';

            updateHeading(selectedCat, selectedSub);
            renderSubcatQuickBar(selectedCat, selectedSub);

            if (countDisplay) {
                countDisplay.textContent = 'Đang lọc sản phẩm...';
            }

            const queryRes = (window.TechZoneStore && typeof TechZoneStore.queryProducts === 'function')
                ? await TechZoneStore.queryProducts({
                    category: selectedCat,
                    sub: selectedSub,
                    component: selectedComp,
                    brand: selectedBrand,
                    price: selectedPrice,
                    q: rawKeyword,
                    sort: sortBy,
                    page: currentPage,
                    limit: PAGE_LIMIT
                })
                : { ok: true, products: [], pagination: { page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1, totalAll: 0 } };

            if (mySeq !== requestSeq) return; // Bỏ qua phản hồi cũ hơn

            const items = Array.isArray(queryRes.products) ? queryRes.products : [];
            const pag = queryRes.pagination || {
                page: 1,
                limit: PAGE_LIMIT,
                total: items.length,
                totalPages: 1,
                totalAll: items.length
            };
            currentPage = pag.page || 1;

            if (countDisplay) {
                const totalAll = pag.totalAll || pag.total;
                countDisplay.textContent = 'Tìm thấy ' + pag.total + ' / ' + totalAll + ' sản phẩm';
            }

            if (items.length === 0) {
                listingContainer.innerHTML =
                    '<div class="empty-products-box">' +
                    '  <div class="empty-icon"><i class="fa-solid fa-box-open"></i></div>' +
                    '  <h3>Không tìm thấy sản phẩm phù hợp</h3>' +
                    '  <p>Vui lòng thử thay đổi điều kiện lọc danh mục, linh kiện, thương hiệu hoặc khoảng giá khác.</p>' +
                    '  <button type="button" class="btn btn-primary" id="btn-empty-reset">' +
                    '    <i class="fa-solid fa-rotate-left"></i> Đặt lại bộ lọc' +
                    '  </button>' +
                    '</div>';
                const emptyResetBtn = document.getElementById('btn-empty-reset');
                if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);
                if (paginationEl) paginationEl.innerHTML = '';
            } else {
                listingContainer.innerHTML = items.map(renderProductCard).join('');
                renderPaginationBar(pag);
            }

            if (scrollToTop) {
                const toolbar = document.querySelector('.product-toolbar');
                if (toolbar && toolbar.scrollIntoView) {
                    toolbar.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        }

        function resetAllFilters() {
            setRadioValue('filter-category', 'all');
            clearRadioGroup('filter-sub');
            setRadioValue('filter-component', 'all');
            setRadioValue('filter-brand', 'all');
            setRadioValue('filter-price', 'all');
            if (searchInput) searchInput.value = '';
            if (sortSelect) sortSelect.value = 'default';
            currentPage = 1;
            try {
                window.history.replaceState(null, '', getListingUrl(''));
            } catch (e) {
                // Ignore on file:// URLs
            }
            applyFilters(1);
        }

        document.querySelectorAll('input[name="filter-category"]').forEach(function (radio) {
            radio.addEventListener('change', function () {
                clearRadioGroup('filter-sub');
                applyFilters(1);
            });
            radio.addEventListener('click', function () {
                if (getRadioValue('filter-sub', '') !== '') {
                    clearRadioGroup('filter-sub');
                    applyFilters(1);
                }
            });
        });

        document.querySelectorAll('input[name="filter-sub"]').forEach(function (radio) {
            radio.addEventListener('change', function () {
                const treeGroup = radio.closest('.cat-tree-group');
                if (treeGroup) {
                    const parentCat = treeGroup.getAttribute('data-tree-cat');
                    if (parentCat) setRadioValue('filter-category', parentCat);
                }
                applyFilters(1);
            });
        });

        document.querySelectorAll(
            'input[name="filter-component"], input[name="filter-brand"], input[name="filter-price"]'
        ).forEach(function (radio) {
            radio.addEventListener('change', function () { applyFilters(1); });
        });

        if (searchInput) {
            let searchTimer = null;
            searchInput.addEventListener('input', function () {
                clearTimeout(searchTimer);
                searchTimer = setTimeout(function () { applyFilters(1); }, 220);
            });
        }
        if (sortSelect) sortSelect.addEventListener('change', function () { applyFilters(1); });
        if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);

        applyFilters(currentPage);
        onSync(function () { applyFilters(currentPage); });
    }

    // ==================== TRANG CHI TIẾT SẢN PHẨM (CHI-TIET.HTML) ====================
    function initProductDetailPage() {
        const wrapper = document.getElementById('detail-page-wrapper');
        if (!wrapper || !window.TechZoneStore) return;

        const allProducts = TechZoneStore.getProducts();
        if (allProducts.length === 0) return;

        const params = new URLSearchParams(window.location.search);
        const productId = params.get('id') || allProducts[0].id;
        let product = allProducts.find(function (p) { return p.id === productId; }) || allProducts[0];

        const configTitleEl = document.getElementById('detail-config-title');
        if (configTitleEl) {
            if (product.category === 'phu-kien') {
                configTitleEl.textContent = 'Chọn phiên bản / màu sắc tùy chọn:';
            } else if (product.category === 'linh-kien') {
                configTitleEl.textContent = 'Chọn phiên bản / dung lượng tùy chọn:';
            } else {
                configTitleEl.textContent = 'Chọn phiên bản CPU, RAM, bộ nhớ / tùy chọn:';
            }
        }

        const siteName = getSiteSettings().siteName || 'T-ZONE';
        document.documentElement.dataset.origTitle = product.name + ' - T-ZONE';
        document.title = product.name + ' - ' + siteName;

        const bcCategory = document.getElementById('breadcrumb-category');
        const bcName = document.getElementById('breadcrumb-product-name');
        if (bcCategory) {
            const parentLabel = CATEGORY_LABELS[product.category] || 'Sản phẩm';
            const subLabel = product.subCategory && CATEGORY_LABELS[product.subCategory] ? CATEGORY_LABELS[product.subCategory] : '';
            bcCategory.textContent = subLabel ? (parentLabel + ' • ' + subLabel) : parentLabel;
            bcCategory.href = getListingUrl(
                'category=' + encodeURIComponent(product.category) +
                (product.subCategory ? '&sub=' + encodeURIComponent(product.subCategory) : '')
            );
        }
        if (bcName) bcName.textContent = product.name;

        // Gallery Images (Avatar selected by Admin shown first / active)
        const mainImgEl = document.getElementById('detail-main-img');
        const thumbsEl = document.getElementById('detail-thumbs-container');
        const avatarPath = TechZoneStore.getProductAvatar(product);

        if (mainImgEl) {
            mainImgEl.src = getAssetUrl(avatarPath);
            mainImgEl.alt = product.name;
        }

        if (thumbsEl) {
            const gallery = product.images.slice();
            // Place chosen avatar first in thumbnails order for clarity
            const avIdx = product.avatarIndex || 0;
            if (avIdx > 0 && avIdx < gallery.length) {
                const chosen = gallery.splice(avIdx, 1)[0];
                gallery.unshift(chosen);
            }

            thumbsEl.innerHTML = gallery.map(function (imgPath, idx) {
                const activeClass = idx === 0 ? ' active' : '';
                return (
                    '<div class="thumb-item' + activeClass + '" data-thumb-src="' + escapeHtml(getAssetUrl(imgPath)) + '">' +
                    '  <img src="' + escapeHtml(getAssetUrl(imgPath)) + '" alt="' + escapeHtml(product.name) + ' ảnh ' + (idx + 1) + '">' +
                    '</div>'
                );
            }).join('');

            thumbsEl.querySelectorAll('.thumb-item').forEach(function (thumb) {
                thumb.addEventListener('click', function () {
                    thumbsEl.querySelectorAll('.thumb-item').forEach(function (t) {
                        t.classList.remove('active');
                    });
                    thumb.classList.add('active');
                    if (mainImgEl) mainImgEl.src = thumb.getAttribute('data-thumb-src');
                });
            });
        }

        // Basic Info & Stock Status
        const brandEl = document.getElementById('detail-product-brand');
        const nameEl = document.getElementById('detail-product-name');
        const skuEl = document.getElementById('detail-sku-code');
        const stockEl = document.getElementById('detail-stock-status');

        if (brandEl) brandEl.textContent = product.brand;
        if (nameEl) nameEl.textContent = product.name;
        if (skuEl) skuEl.textContent = product.sku;

        if (stockEl) {
            if (product.stock <= 0) {
                stockEl.className = 'detail-stock-status out-of-stock';
                stockEl.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Tạm hết hàng';
            } else if (product.stock <= 5) {
                stockEl.className = 'detail-stock-status low-stock';
                stockEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Sắp hết hàng (chỉ còn ' + product.stock + ' sản phẩm)';
            } else {
                stockEl.className = 'detail-stock-status';
                stockEl.innerHTML = '<i class="fa-solid fa-circle-check"></i> Còn hàng (' + product.stock + ' sản phẩm sẵn sàng giao)';
            }
        }

        function refreshDetailRatingHeader() {
            const stats = TechZoneStore.getProductRatingStats(product.id);
            const starsWrap = document.getElementById('detail-stars-icons');
            const ratingEl = document.getElementById('detail-rating-score');
            if (starsWrap) {
                starsWrap.innerHTML = renderStarsHtml(stats.avgRating, stats.reviewCount);
            }
            if (ratingEl) {
                ratingEl.textContent = stats.reviewCount > 0
                    ? stats.avgRating.toFixed(1) + ' (' + stats.reviewCount + ' đánh giá thật)'
                    : 'Chưa có đánh giá';
            }
        }
        refreshDetailRatingHeader();

        // Price & Config Picker
        const priceCurrentEl = document.getElementById('detail-price-current');
        const priceOldEl = document.getElementById('detail-price-old');
        const discountEl = document.getElementById('detail-discount');
        const configContainer = document.getElementById('detail-config-options');

        let selectedConfig = (product.configs && product.configs[0]) || { label: 'Tiêu chuẩn', extraPrice: 0 };

        function updatePriceDisplay() {
            const finalPrice = product.price + (selectedConfig.extraPrice || 0);
            const finalOldPrice = product.oldPrice > product.price
                ? product.oldPrice + (selectedConfig.extraPrice || 0)
                : 0;
            const discountPct = calcDiscount(finalPrice, finalOldPrice);

            if (priceCurrentEl) priceCurrentEl.textContent = formatVND(finalPrice);
            if (priceOldEl) {
                priceOldEl.textContent = finalOldPrice ? formatVND(finalOldPrice) : '';
                priceOldEl.style.display = finalOldPrice ? 'inline' : 'none';
            }
            if (discountEl) {
                discountEl.textContent = discountPct > 0 ? 'Tiết kiệm ' + discountPct + '%' : '';
                discountEl.style.display = discountPct > 0 ? 'inline-block' : 'none';
            }
        }

        if (configContainer && product.configs && product.configs.length) {
            configContainer.innerHTML = product.configs.map(function (cfg, idx) {
                const activeClass = idx === 0 ? ' active' : '';
                return '<div class="config-chip' + activeClass + '" data-cfg-index="' + idx + '">' + escapeHtml(cfg.label) + '</div>';
            }).join('');

            configContainer.querySelectorAll('.config-chip').forEach(function (chip) {
                chip.addEventListener('click', function () {
                    configContainer.querySelectorAll('.config-chip').forEach(function (c) {
                        c.classList.remove('active');
                    });
                    chip.classList.add('active');
                    const cfgIdx = parseInt(chip.getAttribute('data-cfg-index'), 10);
                    selectedConfig = product.configs[cfgIdx] || selectedConfig;
                    updatePriceDisplay();
                });
            });
        }
        updatePriceDisplay();

        // Gifts
        const giftsEl = document.getElementById('detail-gifts-list');
        if (giftsEl && product.gifts) {
            giftsEl.innerHTML = product.gifts.map(function (gift) {
                return '<li><i class="fa-solid fa-circle-check"></i><span>' + escapeHtml(gift) + '</span></li>';
            }).join('');
        }

        // Specs Table
        const specsTableEl = document.getElementById('detail-specs-table');
        if (specsTableEl && product.specs) {
            specsTableEl.innerHTML = Object.keys(product.specs).map(function (key) {
                return (
                    '<tr>' +
                    '  <td class="spec-label">' + escapeHtml(key) + '</td>' +
                    '  <td class="spec-val">' + escapeHtml(product.specs[key]) + '</td>' +
                    '</tr>'
                );
            }).join('');
        }

        // Description (sanitized)
        const descEl = document.getElementById('detail-desc-content');
        if (descEl) descEl.innerHTML = sanitizeHtml(product.description || '');

        // Quantity & Buy / Add to cart
        const qtyInput = document.getElementById('detail-qty-input');
        const btnMinus = document.getElementById('detail-btn-minus');
        const btnPlus = document.getElementById('detail-btn-plus');
        const btnAddCart = document.getElementById('detail-btn-add-cart');
        const btnBuyNow = document.getElementById('detail-btn-buy-now');

        if (product.stock <= 0) {
            if (qtyInput) qtyInput.value = '0';
            if (btnMinus) btnMinus.disabled = true;
            if (btnPlus) btnPlus.disabled = true;
            if (btnAddCart) {
                btnAddCart.disabled = true;
                btnAddCart.innerHTML = '<i class="fa-solid fa-ban"></i> Tạm hết hàng';
            }
            if (btnBuyNow) {
                btnBuyNow.disabled = true;
                btnBuyNow.innerHTML = '<i class="fa-solid fa-ban"></i> TẠM HẾT HÀNG';
            }
        } else {
            if (btnMinus && qtyInput) {
                btnMinus.addEventListener('click', function () {
                    const current = parseInt(qtyInput.value || '1', 10);
                    if (current > 1) qtyInput.value = String(current - 1);
                });
            }
            if (btnPlus && qtyInput) {
                btnPlus.addEventListener('click', function () {
                    const current = parseInt(qtyInput.value || '1', 10);
                    if (current < product.stock) {
                        qtyInput.value = String(current + 1);
                    } else {
                        showToast('Kho chỉ còn ' + product.stock + ' sản phẩm.', 'info');
                    }
                });
            }
            if (btnAddCart) {
                btnAddCart.addEventListener('click', async function () {
                    const qty = parseInt(qtyInput ? qtyInput.value : '1', 10) || 1;
                    btnAddCart.disabled = true;
                    try {
                        const res = await TechZoneStore.addToCart(product.id, selectedConfig.label, qty);
                        if (res && res.ok) {
                            updateCartBadge();
                            showToast('Đã thêm ' + qty + 'x "' + product.name + '" vào giỏ hàng!', 'success');
                        } else {
                            showToast((res && res.error) || 'Không thể thêm vào giỏ.', 'error');
                        }
                    } finally {
                        btnAddCart.disabled = false;
                    }
                });
            }
            if (btnBuyNow) {
                btnBuyNow.addEventListener('click', async function () {
                    const qty = parseInt(qtyInput ? qtyInput.value : '1', 10) || 1;
                    btnBuyNow.disabled = true;
                    try {
                        const res = await TechZoneStore.addToCart(product.id, selectedConfig.label, qty);
                        if (res && res.ok) {
                            window.location.href = getPageUrl('gio-hang.html');
                        } else {
                            showToast((res && res.error) || 'Không thể mua sản phẩm.', 'error');
                            btnBuyNow.disabled = false;
                        }
                    } catch (err) {
                        btnBuyNow.disabled = false;
                    }
                });
            }
        }

        // ==================== REAL USER REVIEWS ON PRODUCT DETAIL ====================
        async function renderProductReviewsSection() {
            const summaryBox = document.getElementById('detail-reviews-summary');
            const formBox = document.getElementById('detail-review-form-box');
            const listBox = document.getElementById('detail-reviews-container');
            if (!listBox) return;

            const stats = TechZoneStore.getProductRatingStats(product.id);
            const reviews = TechZoneStore.getProductReviews(product.id);
            const currentUser = TechZoneStore.getCurrentUser();

            if (summaryBox) {
                let barsHtml = '';
                for (let s = 5; s >= 1; s--) {
                    const count = stats.distribution[s] || 0;
                    const pct = stats.reviewCount > 0 ? Math.round((count / stats.reviewCount) * 100) : 0;
                    barsHtml +=
                        '<div class="rating-bar-row">' +
                        '  <span>' + s + ' <i class="fa-solid fa-star" style="color:#eab308;font-size:11px;"></i></span>' +
                        '  <div class="rating-bar-track"><div class="rating-bar-fill" style="width:' + pct + '%"></div></div>' +
                        '  <span class="rating-bar-count">' + count + '</span>' +
                        '</div>';
                }

                summaryBox.innerHTML =
                    '<div class="reviews-summary-card">' +
                    '  <div class="rating-big-score">' +
                    '    <div class="score-num">' + (stats.reviewCount > 0 ? stats.avgRating.toFixed(1) : '0.0') + '<span>/5</span></div>' +
                    '    <div class="stars" style="color:#eab308;margin:6px 0;">' + renderStarsHtml(stats.avgRating, stats.reviewCount) + '</div>' +
                    '    <div class="score-sub">' + stats.reviewCount + ' đánh giá từ người mua thật</div>' +
                    '  </div>' +
                    '  <div class="rating-bars">' + barsHtml + '</div>' +
                    '</div>';
            }

            if (formBox) {
                if (!currentUser) {
                    const siteName = getSiteSettings().siteName || 'T-ZONE';
                    const redirectTarget = encodeURIComponent('chi-tiet.html?id=' + product.id + '#reviews-section');
                    formBox.innerHTML =
                        '<div class="review-gate-notice">' +
                        '  <div>' +
                        '    <h4><i class="fa-solid fa-shield-halved"></i> Chính sách xem &amp; gửi đánh giá tại ' + escapeHtml(siteName) + '</h4>' +
                        '    <p>Mọi khách hàng (kể cả chưa mua hoặc chưa đăng nhập) đều xem được toàn bộ đánh giá sản phẩm ở trên. Để gửi nhận xét mới, vui lòng đăng nhập bằng tài khoản đã mua sản phẩm này.</p>' +
                        '  </div>' +
                        '  <a href="' + getPageUrl('dang-nhap.html?redirect=' + redirectTarget) + '" class="btn btn-primary" style="padding:10px 18px;font-size:13.5px;">' +
                        '    <i class="fa-solid fa-right-to-bracket"></i> Đăng nhập để đánh giá' +
                        '  </a>' +
                        '</div>';
                } else {
                    const siteName = getSiteSettings().siteName || 'T-ZONE';
                    const check = await TechZoneStore.canUserReviewProduct(currentUser.id, product.id);
                    if (!check || !check.eligible) {
                        const msg = check && check.reason === 'admin-cannot-review'
                            ? 'Tài khoản Quản trị viên xem được toàn bộ đánh giá nhưng không được tự gửi đánh giá sản phẩm để đảm bảo tính khách quan.'
                            : 'Bạn có thể xem toàn bộ đánh giá từ người mua ở trên. Để gửi nhận xét cho sản phẩm này, hãy đặt mua sản phẩm tại ' + siteName + '.';
                        formBox.innerHTML =
                            '<div class="review-gate-notice">' +
                            '  <div>' +
                            '    <h4><i class="fa-solid fa-user-check"></i> Chính sách đánh giá thật tại ' + escapeHtml(siteName) + '</h4>' +
                            '    <p>' + escapeHtml(msg) + '</p>' +
                            '  </div>' +
                            '</div>';
                    } else {
                        const existing = check.existingReview;
                        let selectedStars = existing ? existing.rating : 5;
                        const existingText = existing ? existing.comment : '';

                        formBox.innerHTML =
                            '<form id="product-review-form" class="review-form-card">' +
                            '  <div class="review-form-head">' +
                            '    <h4>' + (existing ? 'Cập nhật đánh giá của bạn' : 'Viết đánh giá của bạn') + '</h4>' +
                            '    <span class="review-verified-badge"><i class="fa-solid fa-circle-check"></i> Đã xác thực đơn #' + escapeHtml(check.orderId) + '</span>' +
                            '  </div>' +
                            '  <div class="star-picker-wrap">' +
                            '    <span>Chọn mức đánh giá:</span>' +
                            '    <div class="star-picker" id="detail-star-picker">' +
                                   [1, 2, 3, 4, 5].map(function (n) {
                                       return '<button type="button" class="star-pick-btn' + (n <= selectedStars ? ' active' : '') + '" data-star="' + n + '" aria-label="' + n + ' sao"><i class="fa-solid fa-star"></i></button>';
                                   }).join('') +
                            '    </div>' +
                            '    <strong id="detail-star-label">' + selectedStars + ' / 5 sao</strong>' +
                            '  </div>' +
                            '  <textarea id="detail-review-comment" rows="3" placeholder="Chia sẻ trải nghiệm sử dụng thực tế của bạn về hiệu năng, màn hình, độ bền và dịch vụ..." required minlength="8">' + escapeHtml(existingText) + '</textarea>' +
                            '  <div style="display:flex;justify-content:flex-end;margin-top:10px;">' +
                            '    <button type="submit" class="btn btn-primary" style="padding:10px 20px;font-size:14px;">' +
                            '      <i class="fa-solid fa-paper-plane"></i> ' + (existing ? 'Cập nhật đánh giá' : 'Gửi đánh giá thật') +
                            '    </button>' +
                            '  </div>' +
                            '</form>';

                        const starBtns = formBox.querySelectorAll('.star-pick-btn');
                        const starLabel = document.getElementById('detail-star-label');
                        starBtns.forEach(function (sb) {
                            sb.addEventListener('click', function () {
                                selectedStars = parseInt(sb.getAttribute('data-star'), 10);
                                starBtns.forEach(function (item) {
                                    const val = parseInt(item.getAttribute('data-star'), 10);
                                    item.classList.toggle('active', val <= selectedStars);
                                });
                                if (starLabel) starLabel.textContent = selectedStars + ' / 5 sao';
                            });
                        });

                        const reviewForm = document.getElementById('product-review-form');
                        if (reviewForm) {
                            reviewForm.addEventListener('submit', async function (ev) {
                                ev.preventDefault();
                                const commentEl = document.getElementById('detail-review-comment');
                                const res = await TechZoneStore.submitProductReview(product.id, selectedStars, commentEl ? commentEl.value : '');
                                if (res && res.ok) {
                                    showToast(res.updated ? 'Đã cập nhật đánh giá của bạn!' : 'Cảm ơn bạn đã gửi đánh giá thật!', 'success');
                                    refreshDetailRatingHeader();
                                    renderProductReviewsSection();
                                } else {
                                    showToast((res && res.error) || 'Không thể gửi đánh giá.', 'error');
                                }
                            });
                        }
                    }
                }
            }

            if (reviews.length === 0) {
                listBox.innerHTML =
                    '<div style="text-align:center;padding:30px 16px;color:var(--text-muted);background:#f8fafc;border-radius:12px;border:1px dashed var(--border-color);">' +
                    '  <i class="fa-regular fa-star" style="font-size:32px;margin-bottom:8px;color:#cbd5e1;"></i>' +
                    '  <p style="font-weight:600;color:var(--text-secondary);">Sản phẩm này chưa có đánh giá nào từ người mua.</p>' +
                    '  <p style="font-size:13px;">Hãy mua và trải nghiệm sản phẩm để chia sẻ đánh giá chân thực đầu tiên!</p>' +
                    '</div>';
            } else {
                listBox.innerHTML = reviews.map(function (r) {
                    const initial = (r.userName || 'K').trim().charAt(0).toUpperCase();
                    return (
                        '<div class="review-item">' +
                        '  <div class="review-header">' +
                        '    <div class="review-avatar">' + escapeHtml(initial) + '</div>' +
                        '    <div>' +
                        '      <div class="review-author">' + escapeHtml(r.userName) +
                        '        <span class="review-verified-badge" style="margin-left:8px;"><i class="fa-solid fa-circle-check"></i> Đã mua hàng</span>' +
                        '      </div>' +
                        '      <div class="review-item-meta">' +
                        '        <span class="stars" style="color:#eab308;font-size:12px;">' + renderStarsHtml(r.rating, 1) + '</span>' +
                        '        <span>' + escapeHtml(formatDateVN(r.createdAt)) + '</span>' +
                        '      </div>' +
                        '    </div>' +
                        '  </div>' +
                        '  <p class="review-text">' + escapeHtml(r.comment) + '</p>' +
                        '</div>'
                    );
                }).join('');
            }
        }
        renderProductReviewsSection();

        // Related Products (4 cards)
        function renderDetailRelated() {
            const relatedContainer = document.getElementById('detail-related-container');
            if (!relatedContainer) return;
            const freshProducts = TechZoneStore.getProducts();
            const sameSub = freshProducts.filter(function (p) {
                return p.subCategory && p.subCategory === product.subCategory && p.id !== product.id;
            });
            const sameCategory = freshProducts.filter(function (p) {
                return p.category === product.category && p.subCategory !== product.subCategory && p.id !== product.id;
            });
            const others = freshProducts.filter(function (p) {
                return p.category !== product.category && p.id !== product.id;
            });
            const relatedList = sameSub.concat(sameCategory).concat(others).slice(0, 4);
            relatedContainer.innerHTML = relatedList.map(renderProductCard).join('');
        }
        renderDetailRelated();

        onSync(function () {
            const fresh = TechZoneStore.getProductById(product.id);
            if (fresh) {
                product = fresh;
                if (nameEl) nameEl.textContent = product.name;
                if (brandEl) brandEl.textContent = product.brand;
                if (skuEl) skuEl.textContent = product.sku;
                if (stockEl) {
                    if (product.stock <= 0) {
                        stockEl.className = 'detail-stock-status out-of-stock';
                        stockEl.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Tạm hết hàng';
                    } else if (product.stock <= 5) {
                        stockEl.className = 'detail-stock-status low-stock';
                        stockEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Sắp hết hàng (chỉ còn ' + product.stock + ' sản phẩm)';
                    } else {
                        stockEl.className = 'detail-stock-status';
                        stockEl.innerHTML = '<i class="fa-solid fa-circle-check"></i> Còn hàng (' + product.stock + ' sản phẩm sẵn sàng giao)';
                    }
                }
                updatePriceDisplay();
            }
            refreshDetailRatingHeader();
            renderProductReviewsSection();
            renderDetailRelated();
        });
    }

    // Export shared UI helpers
    window.TechZoneUI = {
        getAssetUrl: getAssetUrl,
        getPageUrl: getPageUrl,
        getDetailUrl: getDetailUrl,
        getListingUrl: getListingUrl,
        formatVND: formatVND,
        formatDateVN: formatDateVN,
        escapeHtml: escapeHtml,
        normalizeSearchText: normalizeSearchText,
        sanitizeHtml: sanitizeHtml,
        showToast: showToast,
        updateCartBadge: updateCartBadge,
        renderHeaderUserAction: renderHeaderUserAction,
        renderStarsHtml: renderStarsHtml,
        applySiteSettings: applySiteSettings,
        onSync: onSync
    };

    // ==================== BOOTSTRAP ====================
    document.addEventListener('DOMContentLoaded', async function () {
        if (window.TechZoneApiReady) {
            try { await window.TechZoneApiReady; } catch (e) { /* ignore */ }
        }
        initGlobalUI();
        initCrossTabSync();
        initHomePage();
        initProductListingPage();
        initProductDetailPage();
    });
})();
