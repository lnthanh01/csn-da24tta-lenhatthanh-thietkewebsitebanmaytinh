/* ==========================================================================
   T-ZONE - CONTROLLER TRANG QUẢN TRỊ (ADMIN.JS)
   Dashboard Doanh thu & Biểu đồ các tháng, Sản phẩm bán được,
   Quản lý Sản phẩm (Thêm/Sửa/Xóa, Bộ ảnh & Ảnh đại diện, Kiểm soát Tồn kho),
   Quản lý Đơn hàng, Cấp lại mật khẩu (Salted SHA-256), Đánh giá thật & Liên hệ.
   ========================================================================== */

(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', async function () {
        const root = document.getElementById('admin-root');
        if (!root || !window.TechZoneStore || !window.TechZoneUI) return;
        if (window.TechZoneApiReady) {
            try { await window.TechZoneApiReady; } catch (e) { /* ignore */ }
        }

        const UI = window.TechZoneUI;
        let activeTab = 'overview';
        let chartMetric = 'revenue'; // 'revenue' | 'profit'
        let selectedChartYear = new Date().getFullYear();

        function getApiMode() {
            return window.TechZoneApiMode || null;
        }

        function getBackendBadgeInfo() {
            const api = getApiMode();
            if (!api || !api.enabled) {
                return {
                    label: 'Offline (localStorage)',
                    pillClass: 'is-offline',
                    icon: 'fa-hard-drive',
                    detail: 'Chưa kết nối PHP/MySQL'
                };
            }
            return {
                label: 'PHP + MySQL (PDO)',
                pillClass: 'is-mysql',
                icon: 'fa-server',
                detail: 'Storefront & Admin: PHP + MySQL'
            };
        }

        // Modal helpers
        document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const modal = document.getElementById(btn.getAttribute('data-close-modal'));
                if (modal) modal.classList.remove('open');
            });
        });
        document.querySelectorAll('.tz-modal-backdrop').forEach(function (backdrop) {
            backdrop.addEventListener('click', function (e) {
                if (e.target === backdrop) backdrop.classList.remove('open');
            });
        });

        function openModal(id) {
            const modal = document.getElementById(id);
            if (modal) modal.classList.add('open');
        }

        function closeModal(id) {
            const modal = document.getElementById(id);
            if (modal) modal.classList.remove('open');
        }

        // ==================== ACCESS GUARD ====================
        let currentUser = TechZoneStore.getCurrentUser();

        function renderAccessGate(user) {
            root.innerHTML =
                '<div class="admin-access-gate">' +
                '  <div class="admin-gate-card">' +
                '    <div class="admin-gate-icon"><i class="fa-solid fa-shield-halved"></i></div>' +
                '    <h2 style="font-size:22px;font-weight:800;margin-bottom:8px;">Khu Vực Dành Riêng Cho Quản Trị Viên</h2>' +
                '    <p style="font-size:14px;color:var(--text-secondary);margin-bottom:22px;">' +
                       (user
                           ? 'Tài khoản <strong>' + UI.escapeHtml(user.email) + '</strong> hiện là Thành viên, không có quyền truy cập trang Quản trị.'
                           : 'Vui lòng đăng nhập bằng tài khoản Quản trị viên (Admin) để xem doanh thu, quản lý sản phẩm, kho hàng và cấp lại mật khẩu.') +
                '    </p>' +
                '    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">' +
                '      <a href="dang-nhap.html?redirect=admin.html" class="btn btn-primary"><i class="fa-solid fa-right-to-bracket"></i> Đăng nhập Admin</a>' +
                '      <a href="../index.html" class="btn btn-outline"><i class="fa-solid fa-house"></i> Về trang chủ</a>' +
                '    </div>' +
                '  </div>' +
                '</div>';
        }

        if (!currentUser || currentUser.role !== 'admin') {
            renderAccessGate(currentUser);
            return;
        }

        // ==================== RENDER ADMIN SHELL ====================
        async function renderShell() {
            currentUser = TechZoneStore.getCurrentUser();
            if (!currentUser || currentUser.role !== 'admin') {
                document.querySelectorAll('.tz-modal-backdrop.open').forEach(function (m) {
                    m.classList.remove('open');
                });
                renderAccessGate(currentUser);
                return;
            }
            const [analytics, users, contacts] = await Promise.all([
                TechZoneStore.getAdminAnalytics(selectedChartYear),
                TechZoneStore.getUsersForAdmin(),
                TechZoneStore.getContacts()
            ]);
            const siteSettings = TechZoneStore.getSiteSettings ? TechZoneStore.getSiteSettings() : { siteName: 'T-ZONE', logoUrl: 'assets/logo.png' };
            const resetReqCount = users.filter(function (u) { return Boolean(u.resetRequestedAt); }).length;
            const pendingContactsCount = contacts.filter(function (c) { return c.status === 'pending'; }).length;
            const adminInitial = (currentUser.fullName || 'A').trim().charAt(0).toUpperCase();
            const badgeInfo = getBackendBadgeInfo();

            root.innerHTML =
                '<div class="admin-layout">' +
                '  <!-- LEFT SIDEBAR (WIREFRAME: LOGO, THÔNG TIN ADMIN, CHỨC NĂNG) -->' +
                '  <aside class="admin-sidebar" id="admin-sidebar">' +
                '    <div class="admin-sidebar-logo">' +
                '      <a href="../index.html" title="' + UI.escapeHtml(siteSettings.siteName) + '">' +
                '        <img src="' + UI.escapeHtml(UI.getAssetUrl(siteSettings.logoUrl)) + '" alt="' + UI.escapeHtml(siteSettings.siteName) + ' Logo">' +
                '      </a>' +
                '      <a href="../index.html" class="admin-back-store"><i class="fa-solid fa-store"></i> Cửa hàng</a>' +
                '    </div>' +

                '    <div class="admin-profile-box">' +
                '      <div class="admin-profile-top">' +
                '        <div class="admin-avatar">' + UI.escapeHtml(adminInitial) + '</div>' +
                '        <div class="admin-profile-meta">' +
                '          <h4>' + UI.escapeHtml(currentUser.fullName) + '</h4>' +
                '          <span><i class="fa-solid fa-shield-halved"></i> Quản trị viên hệ thống</span>' +
                '        </div>' +
                '      </div>' +
                '      <div class="admin-profile-actions">' +
                '        <a href="dang-nhap.html" class="admin-mini-btn"><i class="fa-solid fa-key"></i> Đổi MK</a>' +
                '        <button type="button" id="admin-btn-logout" class="admin-mini-btn danger"><i class="fa-solid fa-right-from-bracket"></i> Đăng xuất</button>' +
                '      </div>' +
                '    </div>' +

                '    <div class="admin-nav-section">' +
                '      <div class="admin-nav-heading">Chức năng quản trị</div>' +
                '      <div class="admin-nav-list">' +
                '        <button type="button" class="admin-nav-btn' + (activeTab === 'overview' ? ' active' : '') + '" data-admin-tab="overview">' +
                '          <span class="admin-nav-btn-left"><i class="fa-solid fa-chart-line"></i> Doanh thu &amp; Thống kê</span>' +
                '        </button>' +
                '        <button type="button" class="admin-nav-btn' + (activeTab === 'products' ? ' active' : '') + '" data-admin-tab="products">' +
                '          <span class="admin-nav-btn-left"><i class="fa-solid fa-boxes-stacked"></i> Sản phẩm, Bộ ảnh &amp; Kho</span>' +
                '        </button>' +
                '        <button type="button" class="admin-nav-btn' + (activeTab === 'orders' ? ' active' : '') + '" data-admin-tab="orders">' +
                '          <span class="admin-nav-btn-left"><i class="fa-solid fa-receipt"></i> Quản lý Đơn hàng</span>' +
                           (analytics.pendingOrdersCount > 0 ? '<span class="admin-nav-badge">' + analytics.pendingOrdersCount + '</span>' : '') +
                '        </button>' +
                '        <button type="button" class="admin-nav-btn' + (activeTab === 'users' ? ' active' : '') + '" data-admin-tab="users">' +
                '          <span class="admin-nav-btn-left"><i class="fa-solid fa-users-gear"></i> Tài khoản &amp; Cấp lại MK</span>' +
                           (resetReqCount > 0 ? '<span class="admin-nav-badge">' + resetReqCount + '</span>' : '') +
                '        </button>' +
                '        <button type="button" class="admin-nav-btn' + (activeTab === 'feedback' ? ' active' : '') + '" data-admin-tab="feedback">' +
                '          <span class="admin-nav-btn-left"><i class="fa-solid fa-comments"></i> Đánh giá thật &amp; Liên hệ</span>' +
                           (pendingContactsCount > 0 ? '<span class="admin-nav-badge">' + pendingContactsCount + '</span>' : '') +
                '        </button>' +
                '        <button type="button" class="admin-nav-btn' + (activeTab === 'settings' ? ' active' : '') + '" data-admin-tab="settings">' +
                '          <span class="admin-nav-btn-left"><i class="fa-solid fa-sliders"></i> Cài đặt Website &amp; Ngân hàng</span>' +
                '        </button>' +
                '      </div>' +
                '    </div>' +

                '    <div class="admin-sidebar-footer">' +
                '      <div><i class="fa-solid fa-lock"></i> Mật khẩu mã hóa Salted SHA-256</div>' +
                '      <div style="margin-top:4px;color:#93c5fd;"><i class="fa-solid ' + badgeInfo.icon + '"></i> ' + UI.escapeHtml(badgeInfo.label) + '</div>' +
                '      <div style="margin-top:4px;">' + UI.escapeHtml(siteSettings.siteName) + ' Admin Dashboard &bull; 2026</div>' +
                '    </div>' +
                '  </aside>' +

                '  <!-- RIGHT MAIN CONTENT -->' +
                '  <main class="admin-main">' +
                '    <div class="admin-topbar">' +
                '      <div style="display:flex;align-items:center;gap:12px;">' +
                '        <button type="button" class="admin-mobile-toggle" id="admin-mobile-menu-btn"><i class="fa-solid fa-bars"></i> Menu</button>' +
                '        <div>' +
                '          <h1 id="admin-page-title">Tổng Quan Doanh Thu &amp; Bán Hàng</h1>' +
                '          <p id="admin-page-subtitle">Theo dõi doanh thu, biểu đồ theo tháng và danh sách sản phẩm đã bán.</p>' +
                '        </div>' +
                '      </div>' +
                '      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">' +
                '        <div class="admin-db-pill ' + badgeInfo.pillClass + '" id="admin-db-status-pill" title="' + UI.escapeHtml(badgeInfo.detail) + '">' +
                '          <i class="fa-solid ' + badgeInfo.icon + '"></i> <span>' + UI.escapeHtml(badgeInfo.label) + '</span>' +
                '        </div>' +
                '        <button type="button" class="btn btn-primary" id="admin-quick-add-product" style="padding:9px 16px;font-size:13.5px;">' +
                '          <i class="fa-solid fa-plus"></i> Thêm sản phẩm mới' +
                '        </button>' +
                '      </div>' +
                '    </div>' +
                '    <div id="admin-tab-content"></div>' +
                '  </main>' +
                '</div>';

            bindShellEvents();
            renderActiveTab();
        }

        function bindShellEvents() {
            const sidebar = document.getElementById('admin-sidebar');
            const mobileBtn = document.getElementById('admin-mobile-menu-btn');
            if (mobileBtn && sidebar) {
                mobileBtn.addEventListener('click', function () {
                    sidebar.classList.toggle('open');
                });
            }

            root.querySelectorAll('[data-admin-tab]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    activeTab = btn.getAttribute('data-admin-tab');
                    if (sidebar) sidebar.classList.remove('open');
                    root.querySelectorAll('[data-admin-tab]').forEach(function (b) {
                        b.classList.toggle('active', b.getAttribute('data-admin-tab') === activeTab);
                    });
                    renderActiveTab();
                });
            });

            const logoutBtn = document.getElementById('admin-btn-logout');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', async function () {
                    await TechZoneStore.logout();
                    window.location.href = 'dang-nhap.html';
                });
            }

            const quickAddBtn = document.getElementById('admin-quick-add-product');
            if (quickAddBtn) {
                quickAddBtn.addEventListener('click', function () {
                    openProductEditorModal(null);
                });
            }
        }

        function renderActiveTab() {
            const titleEl = document.getElementById('admin-page-title');
            const subEl = document.getElementById('admin-page-subtitle');
            const contentEl = document.getElementById('admin-tab-content');
            if (!contentEl) return;

            if (activeTab === 'overview') {
                if (titleEl) titleEl.textContent = 'Tổng Quan Doanh Thu & Lợi Nhuận';
                if (subEl) subEl.textContent = 'Theo dõi doanh thu, biểu đồ doanh thu các tháng và tất cả sản phẩm bán được.';
                renderOverviewTab(contentEl);
            } else if (activeTab === 'products') {
                if (titleEl) titleEl.textContent = 'Quản Lý Sản Phẩm, Bộ Ảnh & Tồn Kho';
                if (subEl) subEl.textContent = 'Thêm, chỉnh sửa, xóa sản phẩm, thay đổi bộ ảnh, chọn ảnh đại diện và kiểm soát số lượng hiện có.';
                renderProductsTab(contentEl);
            } else if (activeTab === 'orders') {
                if (titleEl) titleEl.textContent = 'Quản Lý Đơn Hàng Khách Hàng';
                if (subEl) subEl.textContent = 'Xem chi tiết đơn hàng, cập nhật trạng thái giao hàng và tự động hoàn kho khi hủy đơn.';
                renderOrdersTab(contentEl);
            } else if (activeTab === 'users') {
                if (titleEl) titleEl.textContent = 'Quản Lý Tài Khoản & Cấp Lại Mật Khẩu';
                if (subEl) subEl.textContent = 'Mật khẩu người dùng được mã hóa một chiều (Salted SHA-256). Admin chỉ được cấp lại mật khẩu mới.';
                renderUsersTab(contentEl);
            } else if (activeTab === 'feedback') {
                if (titleEl) titleEl.textContent = 'Đánh Giá Thực Tế & Yêu Cầu Liên Hệ';
                if (subEl) subEl.textContent = 'Giám sát đánh giá thật từ người mua hàng và xử lý phiếu liên hệ từ khách hàng.';
                renderFeedbackTab(contentEl);
            } else if (activeTab === 'settings') {
                if (titleEl) titleEl.textContent = 'Cài Đặt Website, Banner & Ngân Hàng';
                if (subEl) subEl.textContent = 'Thay đổi linh hoạt logo, tên website, ảnh banner, thông tin liên hệ và tài khoản nhận tiền VietQR.';
                renderSettingsTab(contentEl);
            }
        }

        // ==================== TAB 1: OVERVIEW (WIREFRAME IMAGE 2) ====================
        async function renderOverviewTab(container) {
            if (typeof TechZoneStore.refreshProducts === 'function') {
                await TechZoneStore.refreshProducts(true);
            }
            const analytics = await TechZoneStore.getAdminAnalytics(selectedChartYear);
            const inv = TechZoneStore.getInventorySummary();
            const currentMonthNum = new Date().getMonth() + 1;
            const thisYear = new Date().getFullYear();
            const yearChoices = Array.from(new Set([thisYear - 1, thisYear, thisYear + 1, 2025, 2026, selectedChartYear])).sort();

            const maxMetricVal = Math.max(
                1,
                Math.max.apply(null, analytics.monthlyStats.map(function (m) {
                    return chartMetric === 'profit' ? m.profit : m.revenue;
                }))
            );

            const formatShortMoney = function (val) {
                if (val <= 0) return '0';
                if (val >= 1000000000) return (val / 1000000000).toFixed(1) + 'Tỷ';
                if (val >= 1000000) return Math.round(val / 1000000) + 'Tr';
                return Math.round(val / 1000) + 'K';
            };

            const barsHtml = analytics.monthlyStats.map(function (m) {
                const value = chartMetric === 'profit' ? m.profit : m.revenue;
                const pct = value > 0 ? Math.max(6, Math.round((value / maxMetricVal) * 100)) : 2;
                const fillClass = chartMetric === 'profit'
                    ? 'rev-bar-fill profit'
                    : (m.month === currentMonthNum ? 'rev-bar-fill current-month' : 'rev-bar-fill');

                return (
                    '<div class="rev-bar-col" title="Tháng ' + m.month + ': Doanh thu ' + UI.formatVND(m.revenue) + ' | Lợi nhuận ' + UI.formatVND(m.profit) + ' (' + m.orders + ' đơn)">' +
                    '  <div class="rev-bar-val">' + formatShortMoney(value) + '</div>' +
                    '  <div class="rev-bar-track">' +
                    '    <div class="' + fillClass + '" style="height:' + pct + '%;"></div>' +
                    '  </div>' +
                    '  <div class="rev-bar-label">' + m.label + '</div>' +
                    '</div>'
                );
            }).join('');

            const soldRowsHtml = analytics.soldProducts.length === 0
                ? '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px;">Chưa có sản phẩm nào được bán.</td></tr>'
                : analytics.soldProducts.map(function (sp) {
                    const stockClass = sp.currentStock <= 0 ? 'status-cancelled' : (sp.currentStock <= 5 ? 'status-pending' : 'status-completed');
                    return (
                        '<tr>' +
                        '  <td>' +
                        '    <div class="table-prod-cell">' +
                        '      <img src="' + UI.escapeHtml(UI.getAssetUrl(sp.image)) + '" alt="" class="table-prod-thumb">' +
                        '      <div>' +
                        '        <strong style="display:block;">' + UI.escapeHtml(sp.name) + '</strong>' +
                        '        <small style="color:var(--text-muted);">SKU: ' + UI.escapeHtml(sp.sku) + '</small>' +
                        '      </div>' +
                        '    </div>' +
                        '  </td>' +
                        '  <td><strong>' + sp.qtySold + '</strong> chiếc</td>' +
                        '  <td><strong style="color:var(--primary);">' + UI.formatVND(sp.revenue) + '</strong></td>' +
                        '  <td><strong style="color:var(--success);">+' + UI.formatVND(sp.profit) + '</strong></td>' +
                        '  <td><span class="status-badge ' + stockClass + '">Còn ' + sp.currentStock + '</span></td>' +
                        '  <td>' + UI.escapeHtml(UI.formatDateVN(sp.lastSoldAt)) + '</td>' +
                        '</tr>'
                    );
                }).join('');

            container.innerHTML =
                '<!-- TOP BOX: DOANH THU -->' +
                '<section class="admin-card">' +
                '  <div class="admin-card-header">' +
                '    <h2><i class="fa-solid fa-sack-dollar" style="color:var(--primary);"></i> Doanh Thu &amp; Hiệu Quả Kinh Doanh</h2>' +
                '    <span class="status-badge status-completed">Cập nhật trực tiếp theo đơn hàng</span>' +
                '  </div>' +
                '  <div class="kpi-grid">' +
                '    <div class="kpi-box">' +
                '      <div class="kpi-icon blue"><i class="fa-solid fa-coins"></i></div>' +
                '      <div>' +
                '        <div class="kpi-label">Tổng Doanh Thu</div>' +
                '        <div class="kpi-value">' + UI.formatVND(analytics.totalRevenue) + '</div>' +
                '        <div class="kpi-sub">Từ ' + analytics.activeOrdersCount + ' đơn đã xác nhận' + (analytics.awaitingPaymentCount > 0 ? ' (' + analytics.awaitingPaymentCount + ' chờ duyệt/CK)' : '') + '</div>' +
                '      </div>' +
                '    </div>' +
                '    <div class="kpi-box">' +
                '      <div class="kpi-icon green"><i class="fa-solid fa-chart-line"></i></div>' +
                '      <div>' +
                '        <div class="kpi-label">Lợi Nhuận Ước Tính</div>' +
                '        <div class="kpi-value">' + UI.formatVND(analytics.totalProfit) + '</div>' +
                '        <div class="kpi-sub">Sau trừ giá vốn &amp; voucher</div>' +
                '      </div>' +
                '    </div>' +
                '    <div class="kpi-box">' +
                '      <div class="kpi-icon amber"><i class="fa-solid fa-bag-shopping"></i></div>' +
                '      <div>' +
                '        <div class="kpi-label">Sản Phẩm Đã Bán</div>' +
                '        <div class="kpi-value">' + analytics.totalItemsSold + ' chiếc</div>' +
                '        <div class="kpi-sub">' + analytics.pendingOrdersCount + ' đơn đang chờ duyệt</div>' +
                '      </div>' +
                '    </div>' +
                '    <div class="kpi-box">' +
                '      <div class="kpi-icon rose"><i class="fa-solid fa-warehouse"></i></div>' +
                '      <div>' +
                '        <div class="kpi-label">Tồn Kho Hiện Có</div>' +
                '        <div class="kpi-value">' + inv.totalUnits + ' chiếc</div>' +
                '        <div class="kpi-sub">' + inv.lowStock + ' sắp hết &bull; ' + inv.outOfStock + ' hết hàng</div>' +
                '      </div>' +
                '    </div>' +
                '  </div>' +
                '</section>' +

                '<!-- MIDDLE BOX: BIỂU ĐỒ DOANH THU CÁC THÁNG -->' +
                '<section class="admin-card">' +
                '  <div class="admin-card-header">' +
                '    <h2><i class="fa-solid fa-chart-column" style="color:var(--primary);"></i> Biểu Đồ Doanh Thu Các Tháng (Năm ' + analytics.chartYear + ')</h2>' +
                '    <div class="chart-controls">' +
                '      <select id="overview-chart-year" class="tz-select" style="padding:6px 10px;font-size:12.5px;width:auto;" aria-label="Chọn năm thống kê">' +
                         yearChoices.map(function (yr) {
                             return '<option value="' + yr + '"' + (yr === analytics.chartYear ? ' selected' : '') + '>Năm ' + yr + '</option>';
                         }).join('') +
                '      </select>' +
                '      <button type="button" class="chart-mode-btn' + (chartMetric === 'revenue' ? ' active' : '') + '" data-chart-metric="revenue">Doanh thu</button>' +
                '      <button type="button" class="chart-mode-btn' + (chartMetric === 'profit' ? ' active' : '') + '" data-chart-metric="profit">Lợi nhuận</button>' +
                '    </div>' +
                '  </div>' +
                '  <div class="revenue-chart-wrap">' +
                '    <div class="revenue-bars-grid">' + barsHtml + '</div>' +
                '  </div>' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;font-size:12.5px;color:var(--text-muted);flex-wrap:wrap;gap:8px;">' +
                '    <span><i class="fa-solid fa-circle-info"></i> Di chuột lên từng cột để xem doanh thu, lợi nhuận và số đơn chi tiết của tháng đó.</span>' +
                '    <span>Cột màu đỏ là tháng hiện tại (T' + currentMonthNum + '/' + analytics.chartYear + ')</span>' +
                '  </div>' +
                '</section>' +

                '<!-- BOTTOM BOX: TẤT CẢ SẢN PHẨM BÁN ĐƯỢC -->' +
                '<section class="admin-card">' +
                '  <div class="admin-card-header">' +
                '    <h2><i class="fa-solid fa-bag-shopping" style="color:var(--primary);"></i> Tất Cả Sản Phẩm Bán Được (' + analytics.soldProducts.length + ' mặt hàng)</h2>' +
                '    <input type="text" id="overview-sold-search" class="tz-input" style="max-width:260px;padding:7px 12px;" placeholder="Tìm tên / SKU sản phẩm đã bán...">' +
                '  </div>' +
                '  <div class="admin-table-wrap">' +
                '    <table class="admin-table" id="overview-sold-table">' +
                '      <thead>' +
                '        <tr>' +
                '          <th>Sản phẩm</th>' +
                '          <th>SL đã bán</th>' +
                '          <th>Doanh thu</th>' +
                '          <th>Lợi nhuận</th>' +
                '          <th>Tồn kho hiện có</th>' +
                '          <th>Bán gần nhất</th>' +
                '        </tr>' +
                '      </thead>' +
                '      <tbody>' + soldRowsHtml + '</tbody>' +
                '    </table>' +
                '  </div>' +
                '</section>';

            container.querySelectorAll('[data-chart-metric]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    chartMetric = btn.getAttribute('data-chart-metric');
                    renderOverviewTab(container);
                });
            });

            const yearSelect = document.getElementById('overview-chart-year');
            if (yearSelect) {
                yearSelect.addEventListener('change', function () {
                    selectedChartYear = parseInt(yearSelect.value, 10) || new Date().getFullYear();
                    renderOverviewTab(container);
                });
            }

            const soldSearch = document.getElementById('overview-sold-search');
            const soldTable = document.getElementById('overview-sold-table');
            if (soldSearch && soldTable) {
                soldSearch.addEventListener('input', function () {
                    const q = UI.normalizeSearchText(soldSearch.value);
                    soldTable.querySelectorAll('tbody tr').forEach(function (tr) {
                        tr.style.display = UI.normalizeSearchText(tr.textContent).indexOf(q) !== -1 ? '' : 'none';
                    });
                });
            }
        }

        // ==================== TAB 2: PRODUCTS, GALLERY, AVATAR & STOCK ====================
        let prodSearchVal = '';
        let prodCatFilter = 'all';
        let prodStockFilter = 'all';

        function buildAdminCatFilterOptions(selectedVal) {
            if (typeof CATEGORY_TREE === 'undefined') {
                return '<option value="all">Tất cả danh mục</option>';
            }
            let opts = '<option value="all"' + (selectedVal === 'all' ? ' selected' : '') + '>Tất cả danh mục</option>';
            CATEGORY_TREE.forEach(function (cat) {
                opts += '<option value="' + UI.escapeHtml(cat.id) + '"' + (selectedVal === cat.id ? ' selected' : '') + '>' + UI.escapeHtml(cat.label) + '</option>';
                cat.children.forEach(function (sub) {
                    opts += '<option value="' + UI.escapeHtml(sub.id) + '"' + (selectedVal === sub.id ? ' selected' : '') + '>   • ' + UI.escapeHtml(sub.label) + '</option>';
                });
            });
            return opts;
        }

        function buildAdminSubcategoryOptions(catId, selectedSub) {
            if (typeof CATEGORY_TREE === 'undefined') return '';
            const parent = CATEGORY_TREE.find(function (c) { return c.id === catId; }) || CATEGORY_TREE[0];
            if (!parent) return '';
            return parent.children.map(function (sub) {
                return '<option value="' + UI.escapeHtml(sub.id) + '"' + (selectedSub === sub.id ? ' selected' : '') + '>' + UI.escapeHtml(sub.label) + '</option>';
            }).join('');
        }

        async function renderProductsTab(container) {
            if (typeof TechZoneStore.refreshProducts === 'function') {
                await TechZoneStore.refreshProducts(true);
            }
            function getInvKpisHtml() {
                const inv = TechZoneStore.getInventorySummary();
                return (
                    '  <div class="kpi-box"><div class="kpi-icon blue"><i class="fa-solid fa-boxes-stacked"></i></div><div><div class="kpi-label">Tổng Mẫu Sản Phẩm</div><div class="kpi-value">' + inv.totalSKUs + ' SKU</div></div></div>' +
                    '  <div class="kpi-box"><div class="kpi-icon green"><i class="fa-solid fa-cubes"></i></div><div><div class="kpi-label">Tổng Tồn Kho Hiện Có</div><div class="kpi-value">' + inv.totalUnits + ' chiếc</div></div></div>' +
                    '  <div class="kpi-box"><div class="kpi-icon amber"><i class="fa-solid fa-triangle-exclamation"></i></div><div><div class="kpi-label">Sản Phẩm Sắp Hết (≤5)</div><div class="kpi-value">' + inv.lowStock + ' SKU</div></div></div>' +
                    '  <div class="kpi-box"><div class="kpi-icon rose"><i class="fa-solid fa-circle-xmark"></i></div><div><div class="kpi-label">Đã Hết Hàng (0)</div><div class="kpi-value">' + inv.outOfStock + ' SKU</div></div></div>'
                );
            }

            container.innerHTML =
                '<div class="kpi-grid" id="admin-prod-kpis" style="margin-bottom:20px;">' +
                   getInvKpisHtml() +
                '</div>' +

                '<section class="admin-card">' +
                '  <div class="admin-toolbar">' +
                '    <div class="admin-search-box">' +
                '      <input type="text" id="admin-prod-search" placeholder="Tìm theo tên, SKU, hãng..." value="' + UI.escapeHtml(prodSearchVal) + '">' +
                '      <select id="admin-prod-cat">' + buildAdminCatFilterOptions(prodCatFilter) + '</select>' +
                '      <select id="admin-prod-stock">' +
                '        <option value="all"' + (prodStockFilter === 'all' ? ' selected' : '') + '>Tất cả trạng thái kho</option>' +
                '        <option value="ok"' + (prodStockFilter === 'ok' ? ' selected' : '') + '>Còn nhiều (&gt;5)</option>' +
                '        <option value="low"' + (prodStockFilter === 'low' ? ' selected' : '') + '>Sắp hết (1-5)</option>' +
                '        <option value="out"' + (prodStockFilter === 'out' ? ' selected' : '') + '>Hết hàng (0)</option>' +
                '      </select>' +
                '    </div>' +
                '    <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '      <button type="button" class="btn btn-outline" id="admin-btn-refresh-stock" style="padding:9px 14px;font-size:13.5px;" title="Tải lại tồn kho mới nhất từ CSDL">' +
                '        <i class="fa-solid fa-arrows-rotate"></i> Làm mới kho' +
                '      </button>' +
                '      <button type="button" class="btn btn-primary" id="admin-btn-add-prod" style="padding:9px 18px;font-size:13.5px;">' +
                '        <i class="fa-solid fa-plus"></i> Thêm Sản Phẩm Mới' +
                '      </button>' +
                '    </div>' +
                '  </div>' +

                '  <div class="admin-table-wrap">' +
                '    <table class="admin-table">' +
                '      <thead>' +
                '        <tr>' +
                '          <th>Sản phẩm &amp; Ảnh đại diện</th>' +
                '          <th>Danh mục</th>' +
                '          <th>Giá bán / Vốn</th>' +
                '          <th>Kiểm soát số lượng tồn kho</th>' +
                '          <th>Đánh giá thật</th>' +
                '          <th>Thao tác</th>' +
                '        </tr>' +
                '      </thead>' +
                '      <tbody id="admin-products-tbody"></tbody>' +
                '    </table>' +
                '  </div>' +
                '</section>';

            function renderProductRows() {
                const kpiEl = document.getElementById('admin-prod-kpis');
                if (kpiEl) kpiEl.innerHTML = getInvKpisHtml();

                const tbodyEl = document.getElementById('admin-products-tbody');
                if (!tbodyEl) return;

                const products = TechZoneStore.getProducts();
                const filtered = products.filter(function (p) {
                    if (prodCatFilter !== 'all' && p.category !== prodCatFilter && p.subCategory !== prodCatFilter) return false;
                    if (prodStockFilter === 'out' && p.stock > 0) return false;
                    if (prodStockFilter === 'low' && (p.stock <= 0 || p.stock > 5)) return false;
                    if (prodStockFilter === 'ok' && p.stock <= 5) return false;
                    if (prodSearchVal) {
                        const text = UI.normalizeSearchText(p.name + ' ' + p.sku + ' ' + p.brand);
                        if (text.indexOf(UI.normalizeSearchText(prodSearchVal)) === -1) return false;
                    }
                    return true;
                });

                tbodyEl.innerHTML = filtered.length === 0
                    ? '<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--text-muted);">Không có sản phẩm nào phù hợp điều kiện lọc.</td></tr>'
                    : filtered.map(function (p) {
                        const avatar = TechZoneStore.getProductAvatar(p);
                        const stockBadge = p.stock <= 0
                            ? '<span class="status-badge status-cancelled">Hết hàng</span>'
                            : (p.stock <= 5
                                ? '<span class="status-badge status-pending">Sắp hết (' + p.stock + ')</span>'
                                : '<span class="status-badge status-completed">Còn ' + p.stock + ' sp</span>');
                        const catTitle = CATEGORY_LABELS[p.category] || p.category;
                        const subTitle = p.subCategory && CATEGORY_LABELS[p.subCategory] ? CATEGORY_LABELS[p.subCategory] : '';

                        return (
                            '<tr>' +
                            '  <td>' +
                            '    <div class="table-prod-cell">' +
                            '      <img src="' + UI.escapeHtml(UI.getAssetUrl(avatar)) + '" alt="" class="table-prod-thumb">' +
                            '      <div>' +
                            '        <strong style="display:block;max-width:290px;">' + UI.escapeHtml(p.name) + '</strong>' +
                            '        <small style="color:var(--text-muted);">' + UI.escapeHtml(p.sku) + ' &bull; ' + UI.escapeHtml(p.brand) + ' &bull; <span style="color:var(--primary);font-weight:600;">' + p.images.length + ' ảnh</span></small>' +
                            '      </div>' +
                            '    </div>' +
                            '  </td>' +
                            '  <td><strong>' + UI.escapeHtml(catTitle) + '</strong>' + (subTitle ? '<br><small style="color:var(--text-muted);">' + UI.escapeHtml(subTitle) + '</small>' : '') + '</td>' +
                            '  <td>' +
                            '    <strong style="color:var(--accent);display:block;">' + UI.formatVND(p.price) + '</strong>' +
                            '    <small style="color:var(--text-muted);">Vốn: ' + UI.formatVND(p.costPrice) + '</small>' +
                            '  </td>' +
                            '  <td>' +
                            '    <div style="display:flex;flex-direction:column;gap:6px;">' +
                                   stockBadge +
                            '      <div class="stock-inline-ctrl">' +
                            '        <button type="button" class="stock-btn" data-stock-delta="-1" data-pid="' + UI.escapeHtml(p.id) + '" title="Giảm 1">-</button>' +
                            '        <input type="number" min="0" class="stock-num-input" value="' + p.stock + '" data-stock-set="' + UI.escapeHtml(p.id) + '" aria-label="Số lượng kho">' +
                            '        <button type="button" class="stock-btn" data-stock-delta="1" data-pid="' + UI.escapeHtml(p.id) + '" title="Tăng 1">+</button>' +
                            '      </div>' +
                            '    </div>' +
                            '  </td>' +
                            '  <td>' + (p.reviewCount > 0 ? p.rating.toFixed(1) + '★ (' + p.reviewCount + ')' : '<span style="color:var(--text-muted);">Chưa có</span>') + '</td>' +
                            '  <td>' +
                            '    <div class="action-btns-group">' +
                            '      <button type="button" class="btn-sm primary" data-edit-product="' + UI.escapeHtml(p.id) + '"><i class="fa-solid fa-pen-to-square"></i> Sửa &amp; Bộ ảnh</button>' +
                            '      <button type="button" class="btn-sm danger" data-delete-product="' + UI.escapeHtml(p.id) + '"><i class="fa-solid fa-trash"></i> Xóa</button>' +
                            '    </div>' +
                            '  </td>' +
                            '</tr>'
                        );
                    }).join('');

                tbodyEl.querySelectorAll('[data-stock-delta]').forEach(function (btn) {
                    btn.addEventListener('click', async function () {
                        const pid = btn.getAttribute('data-pid');
                        const delta = parseInt(btn.getAttribute('data-stock-delta'), 10);
                        const res = await TechZoneStore.adjustProductStock(pid, delta);
                        if (res && !res.ok) {
                            UI.showToast(res.error || 'Không thể cập nhật tồn kho.', 'error');
                            return;
                        }
                        UI.showToast('Đã cập nhật tồn kho sản phẩm.', 'success');
                        
                        renderProductRows();
                    });
                });

                tbodyEl.querySelectorAll('[data-stock-set]').forEach(function (inp) {
                    inp.addEventListener('change', async function () {
                        const pid = inp.getAttribute('data-stock-set');
                        const qty = Math.max(0, parseInt(inp.value, 10) || 0);
                        const res = await TechZoneStore.setProductStock(pid, qty);
                        if (res && !res.ok) {
                            UI.showToast(res.error || 'Không thể cập nhật tồn kho.', 'error');
                            return;
                        }
                        UI.showToast('Đã đặt số lượng tồn kho: ' + qty, 'success');
                        
                        renderProductRows();
                    });
                });

                tbodyEl.querySelectorAll('[data-edit-product]').forEach(function (btn) {
                    btn.addEventListener('click', function () {
                        openProductEditorModal(btn.getAttribute('data-edit-product'));
                    });
                });

                tbodyEl.querySelectorAll('[data-delete-product]').forEach(function (btn) {
                    btn.addEventListener('click', async function () {
                        const pid = btn.getAttribute('data-delete-product');
                        const prod = TechZoneStore.getProductById(pid);
                        if (!prod) return;
                        if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm "' + prod.name + '" khỏi hệ thống?')) return;
                        const res = await TechZoneStore.deleteProduct(pid);
                        if (res && res.ok) {
                            UI.showToast('Đã xóa sản phẩm "' + prod.name + '".', 'info');
                            
                            renderProductRows();
                        } else {
                            UI.showToast((res && res.error) || 'Không thể xóa.', 'error');
                        }
                    });
                });
            }

            const searchEl = document.getElementById('admin-prod-search');
            const catEl = document.getElementById('admin-prod-cat');
            const stockEl = document.getElementById('admin-prod-stock');
            const addBtn = document.getElementById('admin-btn-add-prod');
            const refreshStockBtn = document.getElementById('admin-btn-refresh-stock');

            if (refreshStockBtn) {
                refreshStockBtn.addEventListener('click', async function () {
                    refreshStockBtn.disabled = true;
                    if (typeof TechZoneStore.refreshProducts === 'function') {
                        await TechZoneStore.refreshProducts(true);
                    }
                    renderProductRows();
                    refreshStockBtn.disabled = false;
                    UI.showToast('Đã đồng bộ tồn kho mới nhất.', 'info');
                });
            }

            if (searchEl) {
                searchEl.addEventListener('input', function () {
                    prodSearchVal = searchEl.value;
                    renderProductRows();
                });
            }
            if (catEl) {
                catEl.addEventListener('change', function () {
                    prodCatFilter = catEl.value;
                    renderProductRows();
                });
            }
            if (stockEl) {
                stockEl.addEventListener('change', function () {
                    prodStockFilter = stockEl.value;
                    renderProductRows();
                });
            }
            if (addBtn) {
                addBtn.addEventListener('click', function () {
                    openProductEditorModal(null);
                });
            }

            renderProductRows();
        }

        // ==================== PRODUCT & GALLERY / AVATAR MODAL ====================
        function compressImageFile(file, callback, options) {
            const opts = options || {};
            const maxDim = opts.maxDim || 720;
            const preservePng = Boolean(opts.preservePng) && /^image\/png$/i.test(file.type || '');
            const reader = new FileReader();
            reader.onerror = function () {
                UI.showToast('Không thể đọc tệp ảnh đã chọn.', 'error');
            };
            reader.onload = function (ev) {
                const img = new Image();
                img.onerror = function () {
                    UI.showToast('Tệp "' + (file.name || 'ảnh') + '" không phải định dạng ảnh hợp lệ.', 'error');
                };
                img.onload = function () {
                    let w = img.width;
                    let h = img.height;
                    if (w > maxDim || h > maxDim) {
                        if (w > h) {
                            h = Math.round((h * maxDim) / w);
                            w = maxDim;
                        } else {
                            w = Math.round((w * maxDim) / h);
                            h = maxDim;
                        }
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    if (!preservePng) {
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, w, h);
                    }
                    ctx.drawImage(img, 0, 0, w, h);
                    const dataUrl = preservePng
                        ? canvas.toDataURL('image/png')
                        : canvas.toDataURL('image/jpeg', 0.82);
                    callback(dataUrl);
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        }

        function openStoreAssetPicker(onPick) {
            const pickerBody = document.getElementById('admin-asset-picker-body');
            if (!pickerBody || typeof AVAILABLE_ASSET_IMAGES === 'undefined') return;
            pickerBody.innerHTML =
                '<p style="font-size:13.5px;color:var(--text-secondary);">Nhấn vào một hình ảnh bên dưới để chọn:</p>' +
                '<div class="asset-picker-grid">' +
                AVAILABLE_ASSET_IMAGES.map(function (asset) {
                    return (
                        '<div class="asset-pick-item" data-pick-asset="' + UI.escapeHtml(asset.path) + '">' +
                        '  <img src="' + UI.escapeHtml(UI.getAssetUrl(asset.path)) + '" alt="' + UI.escapeHtml(asset.label) + '">' +
                        '  <span>' + UI.escapeHtml(asset.label) + '</span>' +
                        '</div>'
                    );
                }).join('') +
                '</div>';

            pickerBody.querySelectorAll('[data-pick-asset]').forEach(function (card) {
                card.addEventListener('click', function () {
                    const chosenPath = card.getAttribute('data-pick-asset');
                    closeModal('admin-asset-picker-modal');
                    if (typeof onPick === 'function') onPick(chosenPath);
                });
            });

            openModal('admin-asset-picker-modal');
        }

        function openProductEditorModal(productId) {
            const isEdit = Boolean(productId);
            const product = isEdit ? TechZoneStore.getProductById(productId) : null;
            const titleEl = document.getElementById('admin-product-modal-title');
            const bodyEl = document.getElementById('admin-product-modal-body');
            if (!bodyEl) return;

            if (titleEl) {
                titleEl.textContent = isEdit
                    ? 'Chỉnh Sửa Sản Phẩm & Bộ Ảnh: ' + product.name
                    : 'Thêm Sản Phẩm Mới Vào Hệ Thống';
            }

            let workingImages = product ? product.images.slice() : ['assets/image/laptop/scar16_1.jpg'];
            let workingAvatarIndex = product ? (product.avatarIndex || 0) : 0;

            const specsText = product && product.specs
                ? Object.keys(product.specs).map(function (k) { return k + ': ' + product.specs[k]; }).join('\n')
                : 'Vi xử lý (CPU): Intel Core i7\nRAM: 16GB DDR5\nỔ cứng: 512GB NVMe SSD\nBảo hành: 24 tháng chính hãng';

            const giftsText = product && product.gifts
                ? product.gifts.join('\n')
                : 'Bảo hành chính hãng 24 tháng\nMiễn phí giao hàng toàn quốc';

            const configsText = product && product.configs
                ? product.configs.map(function (c) { return c.label + '|' + (c.extraPrice || 0); }).join('\n')
                : 'Tiêu chuẩn (Nguyên bản)|0';

            const currentComponents = product && Array.isArray(product.components) ? product.components : [];
            const componentCheckboxesHtml = (typeof COMPONENT_OPTIONS !== 'undefined' ? COMPONENT_OPTIONS : []).map(function (comp) {
                const checked = currentComponents.indexOf(comp.id) !== -1 ? ' checked' : '';
                return (
                    '<label style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--border-color);border-radius:6px;background:#fff;font-size:12.5px;font-weight:600;cursor:pointer;margin:0;">' +
                    '  <input type="checkbox" name="ap-components" value="' + UI.escapeHtml(comp.id) + '"' + checked + '> ' + UI.escapeHtml(comp.label) +
                    '</label>'
                );
            }).join('');

            bodyEl.innerHTML =
                '<form id="admin-product-form">' +
                '  <div class="tz-form-grid">' +
                '    <div class="tz-field">' +
                '      <label for="ap-name">Tên sản phẩm (*)</label>' +
                '      <input type="text" id="ap-name" class="tz-input" value="' + UI.escapeHtml(product ? product.name : '') + '" required>' +
                '    </div>' +
                '    <div class="tz-field">' +
                '      <label for="ap-sku">Mã SKU (*)</label>' +
                '      <input type="text" id="ap-sku" class="tz-input" value="' + UI.escapeHtml(product ? product.sku : 'TZ-2026-NEW') + '" required>' +
                '    </div>' +
                '  </div>' +

                '  <div class="tz-form-grid" style="grid-template-columns:repeat(3,1fr);">' +
                '    <div class="tz-field">' +
                '      <label for="ap-category">Danh mục chính (*)</label>' +
                '      <select id="ap-category" class="tz-select">' +
                (typeof CATEGORY_TREE !== 'undefined'
                    ? CATEGORY_TREE.map(function (c) {
                        const selCat = product ? product.category : 'laptop';
                        return '<option value="' + UI.escapeHtml(c.id) + '"' + (selCat === c.id ? ' selected' : '') + '>' + UI.escapeHtml(c.label) + '</option>';
                    }).join('')
                    : '') +
                '      </select>' +
                '    </div>' +
                '    <div class="tz-field">' +
                '      <label for="ap-subcategory">Phân loại chi tiết (*)</label>' +
                '      <select id="ap-subcategory" class="tz-select">' +
                buildAdminSubcategoryOptions(product ? product.category : 'laptop', product ? product.subCategory : '') +
                '      </select>' +
                '    </div>' +
                '    <div class="tz-field">' +
                '      <label for="ap-brand">Thương hiệu (*)</label>' +
                '      <input type="text" id="ap-brand" class="tz-input" value="' + UI.escapeHtml(product ? product.brand : 'ASUS') + '" required>' +
                '    </div>' +
                '  </div>' +

                '  <div class="tz-form-grid" style="grid-template-columns:repeat(4,1fr);">' +
                '    <div class="tz-field">' +
                '      <label for="ap-price">Giá bán (VNĐ) (*)</label>' +
                '      <input type="number" id="ap-price" class="tz-input" min="0" step="1000" value="' + (product ? product.price : 25000000) + '" required>' +
                '    </div>' +
                '    <div class="tz-field">' +
                '      <label for="ap-old-price">Giá niêm yết (VNĐ)</label>' +
                '      <input type="number" id="ap-old-price" class="tz-input" min="0" step="1000" value="' + (product ? product.oldPrice : 28000000) + '">' +
                '    </div>' +
                '    <div class="tz-field">' +
                '      <label for="ap-cost-price">Giá vốn nhập (VNĐ)</label>' +
                '      <input type="number" id="ap-cost-price" class="tz-input" min="0" step="1000" value="' + (product ? product.costPrice : 21000000) + '">' +
                '    </div>' +
                '    <div class="tz-field">' +
                '      <label for="ap-stock">Số lượng tồn kho (*)</label>' +
                '      <input type="number" id="ap-stock" class="tz-input" min="0" value="' + (product ? product.stock : 10) + '" required>' +
                '    </div>' +
                '  </div>' +

                '  <div class="tz-form-grid">' +
                '    <div class="tz-field">' +
                '      <label for="ap-specs-summary">Tóm tắt cấu hình nổi bật</label>' +
                '      <input type="text" id="ap-specs-summary" class="tz-input" value="' + UI.escapeHtml(product ? product.specsSummary : 'Core i7 • RTX 4060 • 16GB • 512GB SSD') + '">' +
                '    </div>' +
                '    <div class="tz-field">' +
                '      <label for="ap-badge">Nhãn nổi bật &amp; Flash Sale</label>' +
                '      <div style="display:flex;gap:10px;align-items:center;">' +
                '        <select id="ap-badge" class="tz-select">' +
                '          <option value="new"' + (product && product.badge === 'new' ? ' selected' : '') + '>MỚI</option>' +
                '          <option value="hot"' + (product && product.badge === 'hot' ? ' selected' : '') + '>HOT</option>' +
                '          <option value="sale"' + (product && product.badge === 'sale' ? ' selected' : '') + '>SALE</option>' +
                '          <option value=""' + (product && !product.badge ? ' selected' : '') + '>Không gắn nhãn</option>' +
                '        </select>' +
                '        <label style="display:flex;align-items:center;gap:6px;white-space:nowrap;font-weight:600;margin:0;cursor:pointer;">' +
                '          <input type="checkbox" id="ap-flash-sale"' + (product && product.flashSale ? ' checked' : '') + '> Flash Sale' +
                '        </label>' +
                '      </div>' +
                '    </div>' +
                '  </div>' +

                '  <!-- QUẢN LÝ BỘ ẢNH & CHỌN ẢNH ĐẠI DIỆN -->' +
                '  <div class="tz-field">' +
                '    <label><i class="fa-solid fa-images" style="color:var(--primary);"></i> Quản Lý Bộ Ảnh &amp; Chọn Ảnh Đại Diện Sản Phẩm</label>' +
                '    <div class="gallery-manager-box">' +
                '      <div class="gallery-upload-bar">' +
                '        <label class="btn-sm primary" style="cursor:pointer;">' +
                '          <i class="fa-solid fa-upload"></i> Tải ảnh từ máy tính' +
                '          <input type="file" id="ap-upload-files" accept="image/*" multiple style="display:none;">' +
                '        </label>' +
                '        <button type="button" class="btn-sm success" id="ap-open-asset-picker">' +
                '          <i class="fa-regular fa-folder-open"></i> Chọn từ kho ảnh cửa hàng' +
                '        </button>' +
                '        <div style="display:flex;gap:6px;flex:1;min-width:220px;">' +
                '          <input type="text" id="ap-image-url-input" class="tz-input" style="padding:6px 10px;font-size:12.5px;" placeholder="Hoặc dán URL / đường dẫn ảnh...">' +
                '          <button type="button" class="btn-sm primary" id="ap-add-url-btn">Thêm URL</button>' +
                '        </div>' +
                '      </div>' +
                '      <div class="gallery-thumbs-grid" id="ap-gallery-grid"></div>' +
                '      <small style="display:block;margin-top:8px;color:var(--text-muted);">Bấm nút <strong>"Làm đại diện"</strong> trên ảnh bất kỳ để đặt làm ảnh hiển thị chính ngoài danh sách sản phẩm.</small>' +
                '    </div>' +
                '  </div>' +

                '  <div class="tz-field">' +
                '    <label><i class="fa-solid fa-microchip" style="color:var(--primary);"></i> Thẻ linh kiện / cấu hình (phục vụ bộ lọc trên trang Sản phẩm)</label>' +
                '    <div style="display:flex;flex-wrap:wrap;gap:8px;padding:12px;border:1px solid var(--border-color);border-radius:var(--radius-sm);background:#f8fafc;">' +
                       componentCheckboxesHtml +
                '    </div>' +
                '  </div>' +

                '  <div class="tz-form-grid">' +
                '    <div class="tz-field">' +
                '      <label for="ap-specs-text">Thông số kỹ thuật (Mỗi dòng: Tên: Giá trị)</label>' +
                '      <textarea id="ap-specs-text" class="tz-textarea" rows="4">' + UI.escapeHtml(specsText) + '</textarea>' +
                '    </div>' +
                '    <div class="tz-field">' +
                '      <label for="ap-gifts-text">Quà tặng kèm (Mỗi dòng 1 ưu đãi)</label>' +
                '      <textarea id="ap-gifts-text" class="tz-textarea" rows="4">' + UI.escapeHtml(giftsText) + '</textarea>' +
                '    </div>' +
                '  </div>' +

                '  <div class="tz-form-grid">' +
                '    <div class="tz-field">' +
                '      <label for="ap-configs-text">Phiên bản cấu hình (Mỗi dòng: Tên cấu hình|Giá cộng thêm)</label>' +
                '      <textarea id="ap-configs-text" class="tz-textarea" rows="3">' + UI.escapeHtml(configsText) + '</textarea>' +
                '    </div>' +
                '    <div class="tz-field">' +
                '      <label for="ap-desc">Mô tả chi tiết (HTML hoặc văn bản)</label>' +
                '      <textarea id="ap-desc" class="tz-textarea" rows="3">' + UI.escapeHtml(product ? (product.description || '').trim() : '') + '</textarea>' +
                '    </div>' +
                '  </div>' +

                '  <div style="display:flex;justify-content:flex-end;gap:10px;padding-top:12px;border-top:1px solid var(--border-color);">' +
                '    <button type="button" class="btn btn-outline" id="ap-cancel-btn">Hủy</button>' +
                '    <button type="submit" class="btn btn-primary"><i class="fa-solid fa-floppy-disk"></i> ' + (isEdit ? 'Lưu Cập Nhật' : 'Thêm Sản Phẩm') + '</button>' +
                '  </div>' +
                '</form>';

            function renderGalleryEditor() {
                const grid = document.getElementById('ap-gallery-grid');
                if (!grid) return;
                if (workingAvatarIndex >= workingImages.length) workingAvatarIndex = 0;

                grid.innerHTML = workingImages.map(function (imgPath, idx) {
                    const isAv = idx === workingAvatarIndex;
                    return (
                        '<div class="gallery-edit-card' + (isAv ? ' is-avatar' : '') + '">' +
                        (isAv ? '<span class="avatar-crown-badge"><i class="fa-solid fa-star"></i> Ảnh đại diện</span>' : '') +
                        '  <img src="' + UI.escapeHtml(UI.getAssetUrl(imgPath)) + '" alt="Ảnh ' + (idx + 1) + '">' +
                        '  <div class="gallery-card-actions">' +
                        '    <button type="button" class="set-av-btn' + (isAv ? ' active' : '') + '" data-set-av="' + idx + '">' + (isAv ? 'Đang là ĐD' : 'Làm đại diện') + '</button>' +
                        '    <button type="button" class="del-img-btn" data-del-img="' + idx + '" title="Xóa ảnh"><i class="fa-solid fa-trash"></i></button>' +
                        '  </div>' +
                        '</div>'
                    );
                }).join('');

                grid.querySelectorAll('[data-set-av]').forEach(function (btn) {
                    btn.addEventListener('click', function () {
                        workingAvatarIndex = parseInt(btn.getAttribute('data-set-av'), 10);
                        renderGalleryEditor();
                    });
                });

                grid.querySelectorAll('[data-del-img]').forEach(function (btn) {
                    btn.addEventListener('click', function () {
                        if (workingImages.length <= 1) {
                            UI.showToast('Sản phẩm phải có ít nhất 1 hình ảnh.', 'error');
                            return;
                        }
                        const idx = parseInt(btn.getAttribute('data-del-img'), 10);
                        workingImages.splice(idx, 1);
                        if (workingAvatarIndex === idx) workingAvatarIndex = 0;
                        else if (workingAvatarIndex > idx) workingAvatarIndex -= 1;
                        renderGalleryEditor();
                    });
                });
            }

            renderGalleryEditor();

            const fileInput = document.getElementById('ap-upload-files');
            if (fileInput) {
                fileInput.addEventListener('change', function () {
                    const files = Array.from(fileInput.files || []);
                    files.forEach(function (file) {
                        compressImageFile(file, function (dataUrl) {
                            workingImages.push(dataUrl);
                            renderGalleryEditor();
                        });
                    });
                    fileInput.value = '';
                });
            }

            const addUrlBtn = document.getElementById('ap-add-url-btn');
            const urlInput = document.getElementById('ap-image-url-input');
            if (addUrlBtn && urlInput) {
                addUrlBtn.addEventListener('click', function () {
                    const val = urlInput.value.trim();
                    if (!val) return;
                    workingImages.push(val);
                    urlInput.value = '';
                    renderGalleryEditor();
                });
            }

            const openPickerBtn = document.getElementById('ap-open-asset-picker');
            if (openPickerBtn) {
                openPickerBtn.addEventListener('click', function () {
                    openStoreAssetPicker(function (chosenPath) {
                        workingImages.push(chosenPath);
                        renderGalleryEditor();
                        UI.showToast('Đã thêm ảnh vào bộ ảnh sản phẩm.', 'success');
                    });
                });
            }

            const cancelBtn = document.getElementById('ap-cancel-btn');
            if (cancelBtn) {
                cancelBtn.addEventListener('click', function () {
                    closeModal('admin-product-modal');
                });
            }

            const catSelect = document.getElementById('ap-category');
            const subSelect = document.getElementById('ap-subcategory');
            if (catSelect && subSelect) {
                catSelect.addEventListener('change', function () {
                    subSelect.innerHTML = buildAdminSubcategoryOptions(catSelect.value, '');
                });
            }

            const form = document.getElementById('admin-product-form');
            if (form) {
                form.addEventListener('submit', async function (e) {
                    e.preventDefault();
                    const specsObj = {};
                    document.getElementById('ap-specs-text').value.split('\n').forEach(function (line) {
                        const colonIdx = line.indexOf(':');
                        if (colonIdx > 0) {
                            const k = line.slice(0, colonIdx).trim();
                            const v = line.slice(colonIdx + 1).trim();
                            if (k && v) specsObj[k] = v;
                        }
                    });

                    const giftsArr = document.getElementById('ap-gifts-text').value.split('\n')
                        .map(function (s) { return s.trim(); }).filter(Boolean);

                    const configsArr = document.getElementById('ap-configs-text').value.split('\n')
                        .map(function (line) {
                            const parts = line.split('|');
                            const label = (parts[0] || '').trim();
                            const extra = parseInt(parts[1] || '0', 10) || 0;
                            return label ? { label: label, extraPrice: extra } : null;
                        }).filter(Boolean);

                    const rawDesc = document.getElementById('ap-desc').value.trim();
                    const formattedDesc = rawDesc && rawDesc.indexOf('<') === -1
                        ? '<p>' + UI.escapeHtml(rawDesc) + '</p>'
                        : UI.sanitizeHtml(rawDesc);

                    const selectedComponents = Array.from(form.querySelectorAll('input[name="ap-components"]:checked'))
                        .map(function (cb) { return cb.value; });

                    const payload = {
                        name: document.getElementById('ap-name').value.trim(),
                        sku: document.getElementById('ap-sku').value.trim(),
                        category: document.getElementById('ap-category').value,
                        subCategory: document.getElementById('ap-subcategory').value,
                        brand: document.getElementById('ap-brand').value.trim(),
                        components: selectedComponents,
                        price: Number(document.getElementById('ap-price').value) || 0,
                        oldPrice: Number(document.getElementById('ap-old-price').value) || 0,
                        costPrice: Number(document.getElementById('ap-cost-price').value) || 0,
                        stock: parseInt(document.getElementById('ap-stock').value, 10) || 0,
                        specsSummary: document.getElementById('ap-specs-summary').value.trim(),
                        badge: document.getElementById('ap-badge').value,
                        flashSale: document.getElementById('ap-flash-sale').checked,
                        images: workingImages.slice(),
                        avatarIndex: workingAvatarIndex,
                        specs: specsObj,
                        gifts: giftsArr,
                        configs: configsArr,
                        description: formattedDesc
                    };

                    const res = isEdit
                        ? await TechZoneStore.updateProduct(product.id, payload)
                        : await TechZoneStore.addProduct(payload);

                    if (!res || !res.ok) {
                        UI.showToast((res && res.error) || 'Lỗi lưu sản phẩm.', 'error');
                        return;
                    }

                    closeModal('admin-product-modal');
                    UI.showToast(isEdit ? 'Đã cập nhật sản phẩm & bộ ảnh!' : 'Đã thêm sản phẩm mới vào kho!', 'success');
                    
                    activeTab = 'products';
                    renderShell();
                });
            }

            openModal('admin-product-modal');
        }

        // ==================== TAB 3: ORDERS MANAGEMENT ====================
        let orderStatusFilter = 'all';

        function getAdminPaymentBadge(order) {
            if (order.paymentStatus === 'paid') {
                return '<span class="status-badge status-completed"><i class="fa-solid fa-circle-check"></i> Đã thanh toán</span>';
            }
            if (order.status === 'cancelled') {
                return '<span class="status-badge status-cancelled">Đã hủy</span>';
            }
            if (order.paymentStatus === 'pending_verification') {
                return '<span class="status-badge status-pending"><i class="fa-solid fa-clock"></i> Chờ kiểm tra CK</span>';
            }
            if (order.paymentMethod === 'QR') {
                return '<span class="status-badge status-awaiting-qr"><i class="fa-solid fa-qrcode"></i> Chờ khách CK QR</span>';
            }
            return '<span class="status-badge status-unpaid-cod">Thu tiền COD</span>';
        }

        async function renderOrdersTab(container) {
            const orders = await TechZoneStore.getOrders();
            const pendingVerificationCount = orders.filter(function (o) {
                return o.status !== 'cancelled' && o.paymentStatus === 'pending_verification';
            }).length;

            const filtered = orders.filter(function (o) {
                if (orderStatusFilter === 'pending_verification') {
                    return o.status !== 'cancelled' && o.paymentStatus === 'pending_verification';
                }
                return orderStatusFilter === 'all' || o.status === orderStatusFilter;
            });

            const statusLabels = {
                pending: 'Chờ xác nhận',
                shipping: 'Đang giao hàng',
                completed: 'Hoàn thành',
                cancelled: 'Đã hủy'
            };

            const rowsHtml = filtered.length === 0
                ? '<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--text-muted);">Không có đơn hàng nào.</td></tr>'
                : filtered.map(function (o) {
                    const totalQty = (o.items || []).reduce(function (s, i) { return s + (i.qty || 1); }, 0);
                    const canVerifyQr = o.paymentMethod === 'QR' && o.paymentStatus !== 'paid' && o.status !== 'cancelled';
                    const verifyBtnHtml = canVerifyQr
                        ? '<div style="margin-top:6px;"><button type="button" class="btn-sm success" data-verify-payment="' + UI.escapeHtml(o.id) + '"><i class="fa-solid fa-check"></i> Xác nhận đã thanh toán</button></div>'
                        : '';
                    const bankCode = TechZoneStore.getBankInfo ? TechZoneStore.getBankInfo().bankCode : 'ACB';
                    const methodLabel = o.paymentMethod === 'QR' ? ('QR - ' + bankCode) : o.paymentMethod;
                    return (
                        '<tr>' +
                        '  <td><strong>#' + UI.escapeHtml(o.id) + '</strong><br><small style="color:var(--text-muted);">' + UI.escapeHtml(UI.formatDateVN(o.createdAt)) + '</small></td>' +
                        '  <td><strong>' + UI.escapeHtml(o.customerName) + '</strong><br><small style="color:var(--text-muted);">' + UI.escapeHtml(o.customerPhone) + '</small></td>' +
                        '  <td>' + totalQty + ' sản phẩm</td>' +
                        '  <td><strong style="color:var(--accent);">' + UI.formatVND(o.totalAmount) + '</strong></td>' +
                        '  <td>' +
                        '    <div style="font-weight:700;font-size:12.5px;margin-bottom:4px;">' + UI.escapeHtml(methodLabel) + '</div>' +
                             getAdminPaymentBadge(o) +
                             verifyBtnHtml +
                        '  </td>' +
                        '  <td>' +
                        '    <select class="tz-select" style="padding:6px 10px;font-size:12.5px;min-width:140px;" data-order-status="' + UI.escapeHtml(o.id) + '">' +
                               ['pending', 'shipping', 'completed', 'cancelled'].map(function (st) {
                                   return '<option value="' + st + '"' + (o.status === st ? ' selected' : '') + '>' + statusLabels[st] + '</option>';
                               }).join('') +
                        '    </select>' +
                        '  </td>' +
                        '  <td><button type="button" class="btn-sm primary" data-view-order="' + UI.escapeHtml(o.id) + '"><i class="fa-solid fa-eye"></i> Chi tiết</button></td>' +
                        '</tr>'
                    );
                }).join('');

            const activeBankCode = TechZoneStore.getBankInfo ? TechZoneStore.getBankInfo().bankCode : 'ACB';
            const pendingNoticeHtml = pendingVerificationCount > 0
                ? '<div class="tz-alert tz-alert-warning" style="margin-bottom:16px;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
                  '  <div style="display:flex;align-items:center;gap:10px;">' +
                  '    <i class="fa-solid fa-bell"></i>' +
                  '    <span>Có <strong>' + pendingVerificationCount + '</strong> đơn hàng QR ' + UI.escapeHtml(activeBankCode) + ' khách đã báo chuyển tiền, đang chờ kiểm tra &amp; xác nhận thanh toán!</span>' +
                  '  </div>' +
                  '  <button type="button" class="btn-sm warning" id="btn-filter-qr-pending">Lọc đơn chờ kiểm tra CK</button>' +
                  '</div>'
                : '';

            container.innerHTML =
                '<section class="admin-card">' +
                   pendingNoticeHtml +
                '  <div class="admin-toolbar">' +
                '    <div class="admin-search-box">' +
                '      <select id="admin-order-filter">' +
                '        <option value="all"' + (orderStatusFilter === 'all' ? ' selected' : '') + '>Tất cả trạng thái (' + orders.length + ')</option>' +
                '        <option value="pending_verification"' + (orderStatusFilter === 'pending_verification' ? ' selected' : '') + '>Chờ kiểm tra chuyển khoản QR (' + pendingVerificationCount + ')</option>' +
                '        <option value="pending"' + (orderStatusFilter === 'pending' ? ' selected' : '') + '>Chờ xác nhận</option>' +
                '        <option value="shipping"' + (orderStatusFilter === 'shipping' ? ' selected' : '') + '>Đang giao hàng</option>' +
                '        <option value="completed"' + (orderStatusFilter === 'completed' ? ' selected' : '') + '>Hoàn thành</option>' +
                '        <option value="cancelled"' + (orderStatusFilter === 'cancelled' ? ' selected' : '') + '>Đã hủy</option>' +
                '      </select>' +
                '    </div>' +
                '    <span style="font-size:13px;color:var(--text-muted);"><i class="fa-solid fa-rotate-left"></i> Hủy đơn hàng sẽ tự động hoàn lại số lượng sản phẩm vào kho.</span>' +
                '  </div>' +
                '  <div class="admin-table-wrap">' +
                '    <table class="admin-table">' +
                '      <thead>' +
                '        <tr>' +
                '          <th>Mã đơn</th>' +
                '          <th>Khách hàng</th>' +
                '          <th>Số lượng</th>' +
                '          <th>Tổng thanh toán</th>' +
                '          <th>Thanh toán</th>' +
                '          <th>Trạng thái</th>' +
                '          <th>Xem</th>' +
                '        </tr>' +
                '      </thead>' +
                '      <tbody>' + rowsHtml + '</tbody>' +
                '    </table>' +
                '  </div>' +
                '</section>';

            const filterEl = document.getElementById('admin-order-filter');
            if (filterEl) {
                filterEl.addEventListener('change', function () {
                    orderStatusFilter = filterEl.value;
                    renderOrdersTab(container);
                });
            }

            const qrFilterBtn = document.getElementById('btn-filter-qr-pending');
            if (qrFilterBtn) {
                qrFilterBtn.addEventListener('click', function () {
                    orderStatusFilter = 'pending_verification';
                    renderOrdersTab(container);
                });
            }

            container.querySelectorAll('[data-verify-payment]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const oid = btn.getAttribute('data-verify-payment');
                    const res = await TechZoneStore.verifyOrderPayment(oid);
                    if (res && res.ok) {
                        UI.showToast('Đã xác nhận đơn #' + oid + ' thanh toán thành công!', 'success');
                        
                        renderShell();
                    } else {
                        UI.showToast((res && res.error) || 'Không thể xác nhận thanh toán.', 'error');
                    }
                });
            });

            container.querySelectorAll('[data-order-status]').forEach(function (sel) {
                sel.addEventListener('change', async function () {
                    const oid = sel.getAttribute('data-order-status');
                    const res = await TechZoneStore.updateOrderStatus(oid, sel.value);
                    if (res && res.ok) {
                        UI.showToast('Đã cập nhật trạng thái đơn #' + oid, 'success');
                        
                        renderShell();
                    } else {
                        UI.showToast((res && res.error) || 'Không thể cập nhật trạng thái.', 'error');
                        renderOrdersTab(container);
                    }
                });
            });

            container.querySelectorAll('[data-view-order]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const oid = btn.getAttribute('data-view-order');
                    const order = await TechZoneStore.getOrderById(oid);
                    if (!order) return;
                    const titleEl = document.getElementById('admin-order-modal-title');
                    const bodyEl = document.getElementById('admin-order-modal-body');
                    if (titleEl) titleEl.textContent = 'Chi Tiết Đơn Hàng #' + order.id;
                    if (bodyEl) {
                        const canVerifyModal = order.paymentMethod === 'QR' && order.paymentStatus !== 'paid' && order.status !== 'cancelled';
                        const modalVerifyArea = canVerifyModal
                            ? '<div style="margin-top:14px;display:flex;justify-content:flex-end;">' +
                              '  <button type="button" id="modal-verify-payment-btn" class="btn btn-primary" style="background:var(--success);"><i class="fa-solid fa-circle-check"></i> Xác nhận đã thanh toán thành công</button>' +
                              '</div>'
                            : '';

                        bodyEl.innerHTML =
                            '<div style="font-size:13.5px;line-height:1.7;margin-bottom:16px;background:#f8fafc;padding:14px;border-radius:10px;border:1px solid var(--border-color);">' +
                            '  <div><strong>Khách hàng:</strong> ' + UI.escapeHtml(order.customerName) + ' &bull; ' + UI.escapeHtml(order.customerPhone) + '</div>' +
                            '  <div><strong>Email:</strong> ' + UI.escapeHtml(order.customerEmail) + '</div>' +
                            '  <div><strong>Địa chỉ:</strong> ' + UI.escapeHtml(order.shippingAddress) + '</div>' +
                            '  <div><strong>Ghi chú:</strong> ' + UI.escapeHtml(order.note || 'Không có') + '</div>' +
                            '  <div style="margin-top:6px;"><strong>Thanh toán:</strong> ' + UI.escapeHtml(order.paymentMethod) + ' &nbsp; ' + getAdminPaymentBadge(order) + '</div>' +
                               (order.paymentConfirmedAt ? '<div><strong>Khách báo đã CK lúc:</strong> ' + UI.escapeHtml(UI.formatDateVN(order.paymentConfirmedAt)) + '</div>' : '') +
                               (order.paymentVerifiedAt ? '<div><strong>NV xác nhận lúc:</strong> ' + UI.escapeHtml(UI.formatDateVN(order.paymentVerifiedAt)) + (order.paymentVerifiedBy ? ' (' + UI.escapeHtml(order.paymentVerifiedBy) + ')' : '') + '</div>' : '') +
                            '</div>' +
                            (order.items || []).map(function (it) {
                                return (
                                    '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-color);">' +
                                    '  <div><strong>' + UI.escapeHtml(it.productName) + '</strong> x' + it.qty + '<br><small style="color:var(--text-muted);">' + UI.escapeHtml(it.configLabel) + '</small></div>' +
                                    '  <strong>' + UI.formatVND(it.unitPrice * it.qty) + '</strong>' +
                                    '</div>'
                                );
                            }).join('') +
                            '<div style="display:flex;justify-content:space-between;padding-top:12px;font-size:16px;font-weight:800;">' +
                            '  <span>Tổng cộng (Voucher: ' + UI.escapeHtml(order.voucherCode || 'Không') + ')</span>' +
                            '  <span style="color:var(--accent);">' + UI.formatVND(order.totalAmount) + '</span>' +
                            '</div>' +
                            modalVerifyArea;

                        const modalVerifyBtn = document.getElementById('modal-verify-payment-btn');
                        if (modalVerifyBtn) {
                            modalVerifyBtn.addEventListener('click', async function () {
                                const res = await TechZoneStore.verifyOrderPayment(order.id);
                                if (res && res.ok) {
                                    UI.showToast('Đã xác nhận đơn #' + order.id + ' thanh toán thành công!', 'success');
                                    
                                    closeModal('admin-order-modal');
                                    renderShell();
                                } else {
                                    UI.showToast((res && res.error) || 'Không thể xác nhận thanh toán.', 'error');
                                }
                            });
                        }
                    }
                    openModal('admin-order-modal');
                });
            });
        }

        // ==================== TAB 4: USERS & PASSWORD RESET ONLY ====================
        async function renderUsersTab(container) {
            const users = await TechZoneStore.getUsersForAdmin();

            const rowsHtml = users.map(function (u) {
                const roleBadge = u.role === 'admin'
                    ? '<span class="status-badge status-shipping">Admin</span>'
                    : '<span class="status-badge status-completed">Khách hàng</span>';
                const statusBadge = u.status === 'locked'
                    ? '<span class="status-badge status-cancelled">Đã khóa</span>'
                    : (u.resetRequestedAt
                        ? '<span class="status-badge status-pending"><i class="fa-solid fa-bell"></i> Yêu cầu cấp lại MK</span>'
                        : '<span class="status-badge status-completed">Hoạt động</span>');

                const lockBtn = u.role === 'admin'
                    ? ''
                    : '<button type="button" class="btn-sm ' + (u.status === 'locked' ? 'success' : 'danger') + '" data-toggle-lock="' + UI.escapeHtml(u.id) + '">' +
                      (u.status === 'locked' ? '<i class="fa-solid fa-lock-open"></i> Mở khóa' : '<i class="fa-solid fa-ban"></i> Khóa') +
                      '</button>';

                return (
                    '<tr>' +
                    '  <td><strong>' + UI.escapeHtml(u.fullName) + '</strong><br><small style="color:var(--text-muted);">' + UI.escapeHtml(u.email) + '</small></td>' +
                    '  <td>' + UI.escapeHtml(u.phone) + '</td>' +
                    '  <td>' + roleBadge + '</td>' +
                    '  <td>' +
                    '    <span class="hash-pill" title="Mật khẩu được mã hóa một chiều, không thể giải mã">' +
                    '      <i class="fa-solid fa-lock" style="color:var(--success);"></i> ' + UI.escapeHtml(u.hashPreview) +
                    '    </span>' +
                    '    <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">' + UI.escapeHtml(u.hashAlgorithm) + '</div>' +
                    '  </td>' +
                    '  <td>' + statusBadge + (u.mustChangePassword ? '<div style="font-size:11px;color:#b45309;margin-top:3px;">Chờ user đổi MK tạm</div>' : '') + '</td>' +
                    '  <td>' +
                    '    <div class="action-btns-group">' +
                    '      <button type="button" class="btn-sm warning" data-reset-user-pwd="' + UI.escapeHtml(u.id) + '"><i class="fa-solid fa-key"></i> Cấp lại mật khẩu</button>' +
                           lockBtn +
                    '    </div>' +
                    '  </td>' +
                    '</tr>'
                );
            }).join('');

            container.innerHTML =
                '<div class="tz-alert tz-alert-info" style="margin-bottom:20px;">' +
                '  <i class="fa-solid fa-shield-halved"></i>' +
                '  <div>' +
                '    <strong>Quy tắc bảo mật mật khẩu:</strong> Toàn bộ mật khẩu người dùng được mã hóa một chiều bằng thuật toán <strong>Salted SHA-256 (1000 vòng)</strong> kèm Salt ngẫu nhiên riêng cho từng tài khoản. ' +
                '    Quản trị viên <strong>không thể xem hoặc giải mã mật khẩu hiện tại</strong> của người dùng, mà chỉ có quyền <strong>Cấp lại mật khẩu mới</strong> khi có yêu cầu.' +
                '  </div>' +
                '</div>' +

                '<section class="admin-card">' +
                '  <div class="admin-card-header">' +
                '    <h2><i class="fa-solid fa-users" style="color:var(--primary);"></i> Danh Sách Tài Khoản Hệ Thống (' + users.length + ')</h2>' +
                '  </div>' +
                '  <div class="admin-table-wrap">' +
                '    <table class="admin-table">' +
                '      <thead>' +
                '        <tr>' +
                '          <th>Tài khoản</th>' +
                '          <th>Số điện thoại</th>' +
                '          <th>Vai trò</th>' +
                '          <th>Mật khẩu (Đã mã hóa 1 chiều)</th>' +
                '          <th>Trạng thái</th>' +
                '          <th>Thao tác (Chỉ cấp lại MK)</th>' +
                '        </tr>' +
                '      </thead>' +
                '      <tbody>' + rowsHtml + '</tbody>' +
                '    </table>' +
                '  </div>' +
                '</section>';

            container.querySelectorAll('[data-reset-user-pwd]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const targetId = btn.getAttribute('data-reset-user-pwd');
                    const targetUser = users.find(function (u) { return u.id === targetId; });
                    if (targetUser) openResetPasswordModal(targetUser);
                });
            });

            container.querySelectorAll('[data-toggle-lock]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const res = await TechZoneStore.toggleUserStatus(btn.getAttribute('data-toggle-lock'));
                    if (res && res.ok) {
                        UI.showToast('Đã cập nhật trạng thái tài khoản.', 'info');
                        
                        renderUsersTab(container);
                    } else {
                        UI.showToast((res && res.error) || 'Không thể thay đổi trạng thái.', 'error');
                    }
                });
            });
        }

        function openResetPasswordModal(user) {
            const bodyEl = document.getElementById('admin-reset-pwd-body');
            if (!bodyEl) return;

            const suggested = TechZoneStore.generateTempPassword();
            bodyEl.innerHTML =
                '<div class="tz-alert tz-alert-warning">' +
                '  <i class="fa-solid fa-lock"></i>' +
                '  <span>Bạn không thể xem mật khẩu cũ của <strong>' + UI.escapeHtml(user.fullName) + '</strong> (' + UI.escapeHtml(user.email) + '). Hãy cấp lại mật khẩu tạm thời mới; hệ thống sẽ băm Salted SHA-256 và yêu cầu người dùng đổi lại sau khi đăng nhập.</span>' +
                '</div>' +
                '<form id="admin-reset-pwd-form">' +
                '  <div class="tz-field">' +
                '    <label for="reset-temp-input">Mật khẩu tạm thời mới (* tối thiểu 6 ký tự)</label>' +
                '    <div style="display:flex;gap:8px;">' +
                '      <input type="text" id="reset-temp-input" class="tz-input" value="' + UI.escapeHtml(suggested) + '" required minlength="6">' +
                '      <button type="button" class="btn-sm primary" id="btn-gen-temp-pwd"><i class="fa-solid fa-shuffle"></i> Tạo ngẫu nhiên</button>' +
                '    </div>' +
                '  </div>' +
                '  <div id="admin-reset-result"></div>' +
                '  <div style="display:flex;justify-content:flex-end;gap:10px;" id="admin-reset-actions">' +
                '    <button type="button" class="btn btn-outline" id="btn-cancel-reset">Đóng</button>' +
                '    <button type="submit" class="btn btn-primary"><i class="fa-solid fa-key"></i> Xác Nhận Cấp Lại</button>' +
                '  </div>' +
                '</form>';

            const genBtn = document.getElementById('btn-gen-temp-pwd');
            const tempInput = document.getElementById('reset-temp-input');
            const cancelBtn = document.getElementById('btn-cancel-reset');
            const resultBox = document.getElementById('admin-reset-result');
            const form = document.getElementById('admin-reset-pwd-form');

            if (genBtn && tempInput) {
                genBtn.addEventListener('click', function () {
                    tempInput.value = TechZoneStore.generateTempPassword();
                });
            }
            if (cancelBtn) {
                cancelBtn.addEventListener('click', function () {
                    closeModal('admin-reset-pwd-modal');
                });
            }
            if (form) {
                form.addEventListener('submit', async function (e) {
                    e.preventDefault();
                    const res = await TechZoneStore.adminResetPassword(user.id, tempInput.value);
                    if (!res || !res.ok) {
                        if (resultBox) {
                            resultBox.innerHTML = '<div class="tz-alert tz-alert-error"><span>' + UI.escapeHtml((res && res.error) || 'Không thể cấp lại mật khẩu.') + '</span></div>';
                        }
                        return;
                    }

                    UI.showToast('Đã cấp lại & mã hóa mật khẩu mới cho ' + res.userEmail, 'success');
                    
                    bodyEl.innerHTML =
                        '<div class="tz-alert tz-alert-success">' +
                        '  <i class="fa-solid fa-circle-check"></i>' +
                        '  <div><strong>Cấp lại mật khẩu thành công!</strong> Mật khẩu mới đã được băm Salted SHA-256 và lưu trữ an toàn.</div>' +
                        '</div>' +
                        '<div style="background:#f8fafc;border:1px solid var(--border-color);border-radius:10px;padding:16px;text-align:center;margin-bottom:16px;">' +
                        '  <div style="font-size:13px;color:var(--text-secondary);margin-bottom:6px;">Mật khẩu tạm thời (chỉ hiển thị 1 lần để gửi cho <strong>' + UI.escapeHtml(res.userEmail) + '</strong>):</div>' +
                        '  <div style="font-family:Consolas,monospace;font-size:22px;font-weight:800;color:var(--primary);letter-spacing:1px;" id="issued-pwd-display">' + UI.escapeHtml(res.tempPassword) + '</div>' +
                        '  <button type="button" class="btn-sm primary" id="btn-copy-issued-pwd" style="margin-top:10px;"><i class="fa-regular fa-copy"></i> Sao chép mật khẩu</button>' +
                        '</div>' +
                        '<div style="display:flex;justify-content:flex-end;">' +
                        '  <button type="button" class="btn btn-primary" id="btn-done-reset">Hoàn tất</button>' +
                        '</div>';

                    const copyBtn = document.getElementById('btn-copy-issued-pwd');
                    if (copyBtn) {
                        copyBtn.addEventListener('click', function () {
                            const fallback = function () {
                                const ta = document.createElement('textarea');
                                ta.value = res.tempPassword;
                                ta.style.position = 'fixed';
                                ta.style.opacity = '0';
                                document.body.appendChild(ta);
                                ta.select();
                                try { document.execCommand('copy'); } catch (e) { /* ignore */ }
                                document.body.removeChild(ta);
                            };
                            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                                navigator.clipboard.writeText(res.tempPassword).catch(fallback);
                            } else {
                                fallback();
                            }
                            UI.showToast('Đã sao chép mật khẩu tạm thời.', 'info');
                        });
                    }
                    const doneBtn = document.getElementById('btn-done-reset');
                    if (doneBtn) {
                        doneBtn.addEventListener('click', function () {
                            closeModal('admin-reset-pwd-modal');
                            renderShell();
                        });
                    }
                });
            }

            openModal('admin-reset-pwd-modal');
        }

        // ==================== TAB 5: REAL REVIEWS & CONTACT TICKETS ====================
        async function renderFeedbackTab(container) {
            const reviews = TechZoneStore.getAllReviews();
            const contacts = await TechZoneStore.getContacts();

            const reviewsHtml = reviews.length === 0
                ? '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted);">Chưa có đánh giá thật nào từ khách hàng.</td></tr>'
                : reviews.map(function (r) {
                    return (
                        '<tr>' +
                        '  <td><strong>' + UI.escapeHtml(r.userName) + '</strong><br><small style="color:var(--text-muted);">' + UI.escapeHtml(r.userEmail) + '</small></td>' +
                        '  <td>' + UI.escapeHtml(r.productName || 'T-ZONE') + '<br><span class="review-verified-badge">Đơn #' + UI.escapeHtml(r.orderId) + '</span></td>' +
                        '  <td style="color:#eab308;white-space:nowrap;">' + r.rating + ' ★</td>' +
                        '  <td style="max-width:340px;">' + UI.escapeHtml(r.comment) + '</td>' +
                        '  <td>' + UI.escapeHtml(UI.formatDateVN(r.createdAt)) + '</td>' +
                        '  <td><button type="button" class="btn-sm danger" data-del-review="' + UI.escapeHtml(r.id) + '"><i class="fa-solid fa-trash"></i> Xóa</button></td>' +
                        '</tr>'
                    );
                }).join('');

            const contactsHtml = contacts.length === 0
                ? '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted);">Chưa có yêu cầu liên hệ nào từ khách hàng.</td></tr>'
                : contacts.map(function (c) {
                    const stBadge = c.status === 'resolved'
                        ? '<span class="status-badge status-completed">Đã xử lý</span>'
                        : '<span class="status-badge status-pending">Chờ phản hồi</span>';
                    return (
                        '<tr>' +
                        '  <td><strong>#' + UI.escapeHtml(c.id) + '</strong><br><small style="color:var(--text-muted);">' + UI.escapeHtml(UI.formatDateVN(c.createdAt)) + '</small></td>' +
                        '  <td><strong>' + UI.escapeHtml(c.name) + '</strong><br><small>' + UI.escapeHtml(c.phone) + ' &bull; ' + UI.escapeHtml(c.email) + '</small></td>' +
                        '  <td>' + UI.escapeHtml(c.topicLabel || c.topic) + '</td>' +
                        '  <td style="max-width:320px;">' + UI.escapeHtml(c.message) + '</td>' +
                        '  <td>' + stBadge + '</td>' +
                        '  <td>' +
                        '    <div class="action-btns-group">' +
                        (c.status !== 'resolved'
                            ? '<button type="button" class="btn-sm success" data-resolve-contact="' + UI.escapeHtml(c.id) + '"><i class="fa-solid fa-check"></i> Đánh dấu xong</button>'
                            : '') +
                        '      <button type="button" class="btn-sm danger" data-del-contact="' + UI.escapeHtml(c.id) + '"><i class="fa-solid fa-trash"></i></button>' +
                        '    </div>' +
                        '  </td>' +
                        '</tr>'
                    );
                }).join('');

            container.innerHTML =
                '<section class="admin-card">' +
                '  <div class="admin-card-header">' +
                '    <h2><i class="fa-solid fa-star" style="color:#eab308;"></i> Đánh Giá Thật Từ Khách Hàng Đã Mua (' + reviews.length + ')</h2>' +
                '  </div>' +
                '  <div class="admin-table-wrap">' +
                '    <table class="admin-table">' +
                '      <thead><tr><th>Khách hàng</th><th>Sản phẩm / Đơn xác thực</th><th>Số sao</th><th>Nội dung nhận xét</th><th>Ngày gửi</th><th>Xóa</th></tr></thead>' +
                '      <tbody>' + reviewsHtml + '</tbody>' +
                '    </table>' +
                '  </div>' +
                '</section>' +

                '<section class="admin-card">' +
                '  <div class="admin-card-header">' +
                '    <h2><i class="fa-solid fa-envelope-open-text" style="color:var(--primary);"></i> Phiếu Liên Hệ Từ Trang Liên Hệ (' + contacts.length + ')</h2>' +
                '  </div>' +
                '  <div class="admin-table-wrap">' +
                '    <table class="admin-table">' +
                '      <thead><tr><th>Mã phiếu</th><th>Khách hàng</th><th>Chủ đề</th><th>Nội dung</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>' +
                '      <tbody>' + contactsHtml + '</tbody>' +
                '    </table>' +
                '  </div>' +
                '</section>';

            container.querySelectorAll('[data-del-review]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const res = await TechZoneStore.deleteReview(btn.getAttribute('data-del-review'));
                    if (res && !res.ok) {
                        UI.showToast(res.error || 'Không thể xóa đánh giá.', 'error');
                        return;
                    }
                    UI.showToast('Đã xóa đánh giá.', 'info');
                    
                    renderFeedbackTab(container);
                });
            });

            container.querySelectorAll('[data-resolve-contact]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const res = await TechZoneStore.updateContactStatus(btn.getAttribute('data-resolve-contact'), 'resolved');
                    if (res && !res.ok) {
                        UI.showToast(res.error || 'Không thể cập nhật.', 'error');
                        return;
                    }
                    UI.showToast('Đã đánh dấu phiếu liên hệ hoàn tất.', 'success');
                    
                    renderShell();
                });
            });

            container.querySelectorAll('[data-del-contact]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const res = await TechZoneStore.deleteContact(btn.getAttribute('data-del-contact'));
                    if (res && !res.ok) {
                        UI.showToast(res.error || 'Không thể xóa.', 'error');
                        return;
                    }
                    UI.showToast('Đã xóa phiếu liên hệ.', 'info');
                    
                    renderShell();
                });
            });
        }

        // ==================== TAB 6: WEBSITE & BANK SETTINGS ====================
        function renderSettingsTab(container) {
            const s = TechZoneStore.getSiteSettings();
            const banks = TechZoneStore.VIETQR_BANKS || [];
            const matchedBank = banks.find(function (b) { return b.bin === s.bankBin && b.code === s.bankCode; });

            function buildMediaField(cfg) {
                return (
                    '<div class="settings-media-box">' +
                    '  <div class="settings-media-preview' + (cfg.isLogo ? ' is-logo' : '') + '">' +
                    '    <img id="' + cfg.previewId + '" src="' + UI.escapeHtml(UI.getAssetUrl(cfg.value)) + '" alt="' + UI.escapeHtml(cfg.label) + '">' +
                    '  </div>' +
                    '  <div class="settings-media-controls">' +
                    '    <input type="text" id="' + cfg.inputId + '" class="tz-input" value="' + UI.escapeHtml(cfg.value) + '" placeholder="Đường dẫn ảnh hoặc URL...">' +
                    '    <div class="action-btns-group" style="margin-top:8px;">' +
                    '      <label class="btn-sm primary" style="cursor:pointer;">' +
                    '        <i class="fa-solid fa-upload"></i> Tải ảnh lên' +
                    '        <input type="file" accept="image/*" style="display:none;" data-settings-upload="' + cfg.inputId + '" data-settings-preview="' + cfg.previewId + '" data-settings-logo="' + (cfg.isLogo ? '1' : '0') + '">' +
                    '      </label>' +
                    '      <button type="button" class="btn-sm success" data-settings-pick="' + cfg.inputId + '" data-settings-preview="' + cfg.previewId + '">' +
                    '        <i class="fa-regular fa-folder-open"></i> Chọn từ kho ảnh' +
                    '      </button>' +
                    '    </div>' +
                    '  </div>' +
                    '</div>'
                );
            }

            container.innerHTML =
                '<form id="admin-site-settings-form">' +
                '  <section class="admin-card">' +
                '    <div class="admin-card-header">' +
                '      <h2><i class="fa-solid fa-globe" style="color:var(--primary);"></i> Thương Hiệu &amp; Logo Website</h2>' +
                '    </div>' +
                '    <div class="tz-form-grid">' +
                '      <div class="tz-field">' +
                '        <label for="st-site-name">Tên Website (*)</label>' +
                '        <input type="text" id="st-site-name" class="tz-input" value="' + UI.escapeHtml(s.siteName) + '" required>' +
                '      </div>' +
                '      <div class="tz-field">' +
                '        <label for="st-site-subtitle">Tiêu đề phụ trên tab Trang chủ</label>' +
                '        <input type="text" id="st-site-subtitle" class="tz-input" value="' + UI.escapeHtml(s.siteTitleSuffix) + '">' +
                '      </div>' +
                '    </div>' +
                '    <div class="tz-field">' +
                '      <label for="st-logo-url">Logo Website (Header, Footer, Favicon)</label>' +
                       buildMediaField({ inputId: 'st-logo-url', previewId: 'st-logo-preview', value: s.logoUrl, label: 'Logo Website', isLogo: true }) +
                '    </div>' +
                '    <div class="tz-field" style="margin-bottom:0;">' +
                '      <label for="st-footer-desc">Đoạn mô tả giới thiệu ở Footer</label>' +
                '      <textarea id="st-footer-desc" class="tz-textarea" rows="2">' + UI.escapeHtml(s.footerDesc) + '</textarea>' +
                '    </div>' +
                '  </section>' +

                '  <section class="admin-card">' +
                '    <div class="admin-card-header">' +
                '      <h2><i class="fa-solid fa-address-book" style="color:var(--success);"></i> Địa Chỉ, Số Điện Thoại &amp; Email Liên Hệ</h2>' +
                '    </div>' +
                '    <div class="tz-form-grid">' +
                '      <div class="tz-field">' +
                '        <label for="st-phone">Số điện thoại / Hotline (*)</label>' +
                '        <input type="text" id="st-phone" class="tz-input" value="' + UI.escapeHtml(s.phone) + '" required>' +
                '      </div>' +
                '      <div class="tz-field">' +
                '        <label for="st-email">Email liên hệ (*)</label>' +
                '        <input type="email" id="st-email" class="tz-input" value="' + UI.escapeHtml(s.email) + '" required>' +
                '      </div>' +
                '    </div>' +
                '    <div class="tz-form-grid">' +
                '      <div class="tz-field" style="margin-bottom:0;">' +
                '        <label for="st-address">Địa chỉ Showroom (*)</label>' +
                '        <input type="text" id="st-address" class="tz-input" value="' + UI.escapeHtml(s.address) + '" required>' +
                '      </div>' +
                '      <div class="tz-field" style="margin-bottom:0;">' +
                '        <label for="st-working-hours">Thời gian làm việc</label>' +
                '        <input type="text" id="st-working-hours" class="tz-input" value="' + UI.escapeHtml(s.workingHours) + '">' +
                '      </div>' +
                '    </div>' +
                '  </section>' +

                '  <section class="admin-card">' +
                '    <div class="admin-card-header">' +
                '      <h2><i class="fa-regular fa-images" style="color:var(--primary);"></i> Ảnh &amp; Nội Dung Banner Trang Chủ</h2>' +
                '    </div>' +
                '    <div class="settings-banner-block">' +
                '      <h4>1. Banner Chính (Hero Banner)</h4>' +
                       buildMediaField({ inputId: 'st-hero-banner', previewId: 'st-hero-preview', value: s.heroBannerUrl, label: 'Hero Banner', isLogo: false }) +
                '      <div class="tz-form-grid" style="margin-top:12px;">' +
                '        <div class="tz-field"><label for="st-hero-tag">Nhãn trên tiêu đề</label><input type="text" id="st-hero-tag" class="tz-input" value="' + UI.escapeHtml(s.heroTag) + '"></div>' +
                '        <div class="tz-field"><label for="st-hero-title">Tiêu đề chính Banner</label><input type="text" id="st-hero-title" class="tz-input" value="' + UI.escapeHtml(s.heroTitle) + '"></div>' +
                '      </div>' +
                '      <div class="tz-field" style="margin-bottom:0;"><label for="st-hero-desc">Mô tả Banner chính</label><input type="text" id="st-hero-desc" class="tz-input" value="' + UI.escapeHtml(s.heroDesc) + '"></div>' +
                '    </div>' +

                '    <div class="settings-banner-block">' +
                '      <h4>2. Banner Phụ 1 (Góc phải trên)</h4>' +
                       buildMediaField({ inputId: 'st-promo1-banner', previewId: 'st-promo1-preview', value: s.promoBanner1Url, label: 'Banner Phụ 1', isLogo: false }) +
                '      <div class="tz-form-grid" style="margin-top:12px;margin-bottom:0;">' +
                '        <div class="tz-field" style="margin-bottom:0;"><label for="st-promo1-title">Tiêu đề Banner phụ 1</label><input type="text" id="st-promo1-title" class="tz-input" value="' + UI.escapeHtml(s.promoTitle1) + '"></div>' +
                '        <div class="tz-field" style="margin-bottom:0;"><label for="st-promo1-desc">Mô tả Banner phụ 1</label><input type="text" id="st-promo1-desc" class="tz-input" value="' + UI.escapeHtml(s.promoDesc1) + '"></div>' +
                '      </div>' +
                '    </div>' +

                '    <div class="settings-banner-block" style="margin-bottom:0;">' +
                '      <h4>3. Banner Phụ 2 (Góc phải dưới)</h4>' +
                       buildMediaField({ inputId: 'st-promo2-banner', previewId: 'st-promo2-preview', value: s.promoBanner2Url, label: 'Banner Phụ 2', isLogo: false }) +
                '      <div class="tz-form-grid" style="margin-top:12px;margin-bottom:0;">' +
                '        <div class="tz-field" style="margin-bottom:0;"><label for="st-promo2-title">Tiêu đề Banner phụ 2</label><input type="text" id="st-promo2-title" class="tz-input" value="' + UI.escapeHtml(s.promoTitle2) + '"></div>' +
                '        <div class="tz-field" style="margin-bottom:0;"><label for="st-promo2-desc">Mô tả Banner phụ 2</label><input type="text" id="st-promo2-desc" class="tz-input" value="' + UI.escapeHtml(s.promoDesc2) + '"></div>' +
                '      </div>' +
                '    </div>' +
                '  </section>' +

                '  <section class="admin-card">' +
                '    <div class="admin-card-header">' +
                '      <h2><i class="fa-solid fa-building-columns" style="color:var(--primary);"></i> Tài Khoản Ngân Hàng &amp; Thanh Toán VietQR</h2>' +
                '    </div>' +
                '    <div class="settings-grid-3">' +
                '      <div class="tz-field">' +
                '        <label for="st-bank-preset">Chọn nhanh Ngân hàng</label>' +
                '        <select id="st-bank-preset" class="tz-select">' +
                           banks.map(function (b) {
                               const selected = matchedBank && matchedBank.bin === b.bin && matchedBank.code === b.code;
                               return '<option value="' + UI.escapeHtml(b.code) + '"' + (selected ? ' selected' : '') + '>' + UI.escapeHtml(b.code + ' - ' + b.name) + '</option>';
                           }).join('') +
                '          <option value="CUSTOM"' + (!matchedBank ? ' selected' : '') + '>Ngân hàng khác (Nhập thủ công)</option>' +
                '        </select>' +
                '      </div>' +
                '      <div class="tz-field">' +
                '        <label for="st-bank-code">Mã ngân hàng (VD: ACB)</label>' +
                '        <input type="text" id="st-bank-code" class="tz-input" value="' + UI.escapeHtml(s.bankCode) + '" required>' +
                '      </div>' +
                '      <div class="tz-field">' +
                '        <label for="st-bank-bin">Mã BIN NAPAS (6 số)</label>' +
                '        <input type="text" id="st-bank-bin" class="tz-input" value="' + UI.escapeHtml(s.bankBin) + '" pattern="[0-9]{6}" required>' +
                '      </div>' +
                '    </div>' +
                '    <div class="settings-grid-bank">' +
                '      <div class="tz-field" style="margin-bottom:0;">' +
                '        <label for="st-bank-name">Tên đầy đủ ngân hàng</label>' +
                '        <input type="text" id="st-bank-name" class="tz-input" value="' + UI.escapeHtml(s.bankName) + '" required>' +
                '      </div>' +
                '      <div class="tz-field" style="margin-bottom:0;">' +
                '        <label for="st-account-number">Số tài khoản (*)</label>' +
                '        <input type="text" id="st-account-number" class="tz-input" value="' + UI.escapeHtml(s.accountNumber) + '" required>' +
                '      </div>' +
                '      <div class="tz-field" style="margin-bottom:0;">' +
                '        <label for="st-account-name">Chủ tài khoản (*)</label>' +
                '        <input type="text" id="st-account-name" class="tz-input" value="' + UI.escapeHtml(s.accountName) + '" required>' +
                '      </div>' +
                '    </div>' +
                '  </section>' +

                '  <div class="settings-sticky-actions">' +
                '    <button type="button" id="btn-reset-site-settings" class="btn btn-outline"><i class="fa-solid fa-rotate-left"></i> Khôi phục mặc định</button>' +
                '    <button type="submit" id="btn-save-site-settings" class="btn btn-primary"><i class="fa-solid fa-floppy-disk"></i> Lưu Tất Cả Cài Đặt</button>' +
                '  </div>' +
                '</form>';

            // Live preview on manual URL input
            ['st-logo-url', 'st-hero-banner', 'st-promo1-banner', 'st-promo2-banner'].forEach(function (inpId) {
                const inp = document.getElementById(inpId);
                const previewId = inpId === 'st-logo-url' ? 'st-logo-preview' : (inpId === 'st-hero-banner' ? 'st-hero-preview' : (inpId === 'st-promo1-banner' ? 'st-promo1-preview' : 'st-promo2-preview'));
                const img = document.getElementById(previewId);
                if (inp && img) {
                    inp.addEventListener('input', function () {
                        const val = inp.value.trim();
                        if (val) img.src = UI.getAssetUrl(val);
                    });
                }
            });

            // Upload file handlers
            container.querySelectorAll('[data-settings-upload]').forEach(function (fileInp) {
                fileInp.addEventListener('change', function () {
                    const file = fileInp.files && fileInp.files[0];
                    if (!file) return;
                    const targetInput = document.getElementById(fileInp.getAttribute('data-settings-upload'));
                    const targetPreview = document.getElementById(fileInp.getAttribute('data-settings-preview'));
                    const isLogo = fileInp.getAttribute('data-settings-logo') === '1';
                    compressImageFile(file, function (dataUrl) {
                        if (targetInput) targetInput.value = dataUrl;
                        if (targetPreview) targetPreview.src = dataUrl;
                        UI.showToast('Đã tải ảnh lên! Nhấn "Lưu Tất Cả Cài Đặt" để áp dụng.', 'info');
                    }, {
                        maxDim: isLogo ? 480 : 1280,
                        preservePng: isLogo
                    });
                    fileInp.value = '';
                });
            });

            // Asset picker handlers
            container.querySelectorAll('[data-settings-pick]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const targetInput = document.getElementById(btn.getAttribute('data-settings-pick'));
                    const targetPreview = document.getElementById(btn.getAttribute('data-settings-preview'));
                    openStoreAssetPicker(function (chosenPath) {
                        if (targetInput) targetInput.value = chosenPath;
                        if (targetPreview) targetPreview.src = UI.getAssetUrl(chosenPath);
                        UI.showToast('Đã chọn ảnh! Nhấn "Lưu Tất Cả Cài Đặt" để áp dụng.', 'info');
                    });
                });
            });

            // Bank preset selector
            const presetEl = document.getElementById('st-bank-preset');
            if (presetEl) {
                presetEl.addEventListener('change', function () {
                    const chosen = banks.find(function (b) { return b.code === presetEl.value; });
                    if (!chosen) return;
                    const codeEl = document.getElementById('st-bank-code');
                    const nameEl = document.getElementById('st-bank-name');
                    const binEl = document.getElementById('st-bank-bin');
                    if (codeEl) codeEl.value = chosen.code;
                    if (nameEl) nameEl.value = chosen.name;
                    if (binEl) binEl.value = chosen.bin;
                });
            }

            // Reset settings
            const resetBtn = document.getElementById('btn-reset-site-settings');
            if (resetBtn) {
                resetBtn.addEventListener('click', async function () {
                    if (!window.confirm('Khôi phục toàn bộ cài đặt website, banner và thông tin ngân hàng về mặc định?')) return;
                    const res = await TechZoneStore.resetSiteSettings();
                    if (!res || !res.ok) {
                        UI.showToast((res && res.error) || 'Không thể khôi phục cài đặt.', 'error');
                        return;
                    }
                    if (typeof UI.applySiteSettings === 'function') UI.applySiteSettings();
                    UI.showToast('Đã khôi phục cài đặt mặc định!', 'success');
                    
                    renderShell();
                });
            }

            // Save settings
            const form = document.getElementById('admin-site-settings-form');
            if (form) {
                form.addEventListener('submit', async function (e) {
                    e.preventDefault();
                    const res = await TechZoneStore.updateSiteSettings({
                        siteName: document.getElementById('st-site-name').value,
                        siteTitleSuffix: document.getElementById('st-site-subtitle').value,
                        logoUrl: document.getElementById('st-logo-url').value,
                        footerDesc: document.getElementById('st-footer-desc').value,
                        phone: document.getElementById('st-phone').value,
                        email: document.getElementById('st-email').value,
                        address: document.getElementById('st-address').value,
                        workingHours: document.getElementById('st-working-hours').value,
                        heroBannerUrl: document.getElementById('st-hero-banner').value,
                        heroTag: document.getElementById('st-hero-tag').value,
                        heroTitle: document.getElementById('st-hero-title').value,
                        heroDesc: document.getElementById('st-hero-desc').value,
                        promoBanner1Url: document.getElementById('st-promo1-banner').value,
                        promoTitle1: document.getElementById('st-promo1-title').value,
                        promoDesc1: document.getElementById('st-promo1-desc').value,
                        promoBanner2Url: document.getElementById('st-promo2-banner').value,
                        promoTitle2: document.getElementById('st-promo2-title').value,
                        promoDesc2: document.getElementById('st-promo2-desc').value,
                        bankCode: document.getElementById('st-bank-code').value,
                        bankName: document.getElementById('st-bank-name').value,
                        bankBin: document.getElementById('st-bank-bin').value,
                        accountNumber: document.getElementById('st-account-number').value,
                        accountName: document.getElementById('st-account-name').value
                    });
                    if (!res || !res.ok) {
                        UI.showToast((res && res.error) || 'Không thể lưu cài đặt.', 'error');
                        return;
                    }
                    if (typeof UI.applySiteSettings === 'function') UI.applySiteSettings();
                    UI.showToast('Đã lưu cài đặt Website & Ngân hàng thành công!', 'success');
                    
                    renderShell();
                });
            }
        }

        await renderShell();
        let lastAutoRefreshAt = Date.now();
        function scheduleAutoRefreshOnFocus() {
            if (document.hidden || document.querySelector('.tz-modal-backdrop.open')) return;
            const now = Date.now();
            if (now - lastAutoRefreshAt < 4000) return;
            lastAutoRefreshAt = now;
            if (activeTab === 'overview' || activeTab === 'products' || activeTab === 'orders') {
                renderShell();
            }
        }
        window.addEventListener('focus', scheduleAutoRefreshOnFocus);
        document.addEventListener('visibilitychange', scheduleAutoRefreshOnFocus);
        UI.onSync(function () {
            if (!document.querySelector('.tz-modal-backdrop.open')) {
                lastAutoRefreshAt = Date.now();
                renderShell();
            }
        });
    });
})();
