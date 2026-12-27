/* ==========================================================================
   T-ZONE - CONTROLLER TRANG ĐĂNG NHẬP, ĐĂNG KÝ & TÀI KHOẢN (AUTH.JS)
   ========================================================================== */

(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', async function () {
        const wrapper = document.getElementById('auth-page-wrapper');
        if (!wrapper || !window.TechZoneStore || !window.TechZoneUI) return;
        if (window.TechZoneApiReady) {
            try { await window.TechZoneApiReady; } catch (e) { /* ignore */ }
        }

        const UI = window.TechZoneUI;
        const params = new URLSearchParams(window.location.search);
        const redirectTarget = params.get('redirect') || '';
        const initialTab = params.get('tab') === 'register' ? 'register' : 'login';

        const forgotModal = document.getElementById('forgot-pwd-modal');
        const forgotClose = document.getElementById('forgot-modal-close');
        const forgotForm = document.getElementById('forgot-reset-form');
        const forgotFeedback = document.getElementById('forgot-feedback');

        if (forgotClose && forgotModal) {
            forgotClose.addEventListener('click', function () {
                forgotModal.classList.remove('open');
            });
            forgotModal.addEventListener('click', function (e) {
                if (e.target === forgotModal) forgotModal.classList.remove('open');
            });
        }

        if (forgotForm) {
            forgotForm.addEventListener('submit', async function (e) {
                e.preventDefault();
                const emailInput = document.getElementById('forgot-email-input');
                const emailVal = emailInput ? emailInput.value.trim() : '';
                const res = await TechZoneStore.requestPasswordReset(emailVal);
                if (!res || !res.ok) {
                    if (forgotFeedback) {
                        forgotFeedback.innerHTML = '<div class="tz-alert tz-alert-error"><i class="fa-solid fa-circle-exclamation"></i><span>' + UI.escapeHtml((res && res.error) || 'Không thể gửi yêu cầu.') + '</span></div>';
                    }
                    return;
                }
                if (forgotFeedback) {
                    forgotFeedback.innerHTML = '<div class="tz-alert tz-alert-success"><i class="fa-solid fa-circle-check"></i><span>' + UI.escapeHtml(res.message) + '</span></div>';
                }
                UI.showToast('Đã gửi yêu cầu cấp lại mật khẩu tới Admin!', 'success');
            });
        }

        function sanitizeRedirect(url) {
            if (!url) return '';
            // Only allow safe local relative paths
            if (/^(https?:|javascript:|data:|\/\/)/i.test(url)) return '';
            return url;
        }

        function renderGuestAuthView(activeTab) {
            const siteName = TechZoneStore.getSiteSettings ? TechZoneStore.getSiteSettings().siteName : 'T-ZONE';
            const bc = document.getElementById('auth-breadcrumb-label');
            if (bc) bc.textContent = activeTab === 'register' ? 'Đăng ký tài khoản' : 'Đăng nhập tài khoản';

            wrapper.innerHTML =
                '<div class="auth-page-wrap">' +
                '  <div class="auth-side-panel">' +
                '    <div>' +
                '      <span class="hero-tag" style="margin-bottom:14px;">' + UI.escapeHtml(siteName.toUpperCase()) + ' MEMBER</span>' +
                '      <h2>Trải Nghiệm Mua Sắm Công Nghệ Chuẩn Chính Hãng</h2>' +
                '      <p>Đăng nhập hoặc tạo tài khoản ' + UI.escapeHtml(siteName) + ' để theo dõi đơn hàng, áp dụng voucher thành viên và gửi đánh giá sản phẩm thực tế.</p>' +
                '      <ul class="auth-perks-list">' +
                '        <li><i class="fa-solid fa-circle-check"></i><span>Theo dõi lịch sử đơn hàng &amp; bảo hành điện tử 24 tháng</span></li>' +
                '        <li><i class="fa-solid fa-circle-check"></i><span>Đánh giá chân thực các sản phẩm đã mua tại ' + UI.escapeHtml(siteName) + '</span></li>' +
                '        <li><i class="fa-solid fa-circle-check"></i><span>Thanh toán nhanh chóng, lưu sẵn thông tin giao hàng</span></li>' +
                '      </ul>' +
                '    </div>' +
                '    <div class="auth-security-badge">' +
                '      <i class="fa-solid fa-shield-halved" style="color:var(--secondary);margin-right:6px;"></i>' +
                '      <strong>Cam kết bảo mật:</strong> Mật khẩu được băm một chiều bằng thuật toán <strong>Salted SHA-256 (1000 vòng)</strong>. Ngay cả Quản trị viên cũng không thể xem mật khẩu gốc của bạn, chỉ được cấp lại mật khẩu mới khi có yêu cầu.' +
                '    </div>' +
                '  </div>' +
                '  <div class="auth-form-panel">' +
                '    <div class="auth-tabs">' +
                '      <button type="button" class="auth-tab-btn' + (activeTab === 'login' ? ' active' : '') + '" data-auth-tab="login">Đăng Nhập</button>' +
                '      <button type="button" class="auth-tab-btn' + (activeTab === 'register' ? ' active' : '') + '" data-auth-tab="register">Đăng Ký</button>' +
                '    </div>' +
                '    <div id="auth-feedback"></div>' +

                '    <!-- LOGIN FORM -->' +
                '    <form id="login-form" style="display:' + (activeTab === 'login' ? 'block' : 'none') + ';">' +
                '      <div class="tz-field">' +
                '        <label for="login-email">Email hoặc tên đăng nhập admin (*)</label>' +
                '        <input type="text" id="login-email" class="tz-input" placeholder="example@gmail.com" required>' +
                '      </div>' +
                '      <div class="tz-field">' +
                '        <label for="login-password">Mật khẩu (*)</label>' +
                '        <div class="tz-input-group">' +
                '          <input type="password" id="login-password" class="tz-input" placeholder="Nhập mật khẩu của bạn" required>' +
                '          <button type="button" class="tz-eye-btn" data-toggle-pwd="login-password" aria-label="Hiện/ẩn mật khẩu"><i class="fa-regular fa-eye"></i></button>' +
                '        </div>' +
                '      </div>' +
                '      <div style="display:flex;justify-content:flex-end;margin-bottom:16px;">' +
                '        <button type="button" id="btn-open-forgot" style="background:none;border:none;color:var(--primary);font-size:13px;font-weight:600;cursor:pointer;">Quên mật khẩu? Yêu cầu Admin cấp lại</button>' +
                '      </div>' +
                '      <button type="submit" class="btn btn-primary" style="width:100%;"><i class="fa-solid fa-right-to-bracket"></i> Đăng Nhập Ngay</button>' +

                '      <div class="demo-accounts-box">' +
                '        <h4><i class="fa-solid fa-flask"></i> Tài khoản thử nghiệm (Mật khẩu lưu dạng mã hóa SHA-256)</h4>' +
                '        <div class="demo-fill-row">' +
                '          <span><strong>Admin:</strong> admin@t-zone.vn / Admin@123</span>' +
                '          <button type="button" class="btn-demo-fill" data-fill-email="admin@t-zone.vn" data-fill-pwd="Admin@123">Điền Admin</button>' +
                '        </div>' +
                '        <div class="demo-fill-row">' +
                '          <span><strong>Khách hàng:</strong> khachhang@t-zone.vn / User@123</span>' +
                '          <button type="button" class="btn-demo-fill" data-fill-email="khachhang@t-zone.vn" data-fill-pwd="User@123">Điền Khách</button>' +
                '        </div>' +
                '      </div>' +
                '    </form>' +

                '    <!-- REGISTER FORM -->' +
                '    <form id="register-form" style="display:' + (activeTab === 'register' ? 'block' : 'none') + ';">' +
                '      <div class="tz-field">' +
                '        <label for="reg-name">Họ và tên (*)</label>' +
                '        <input type="text" id="reg-name" class="tz-input" placeholder="Nguyễn Văn A" required minlength="2">' +
                '      </div>' +
                '      <div class="tz-form-grid">' +
                '        <div class="tz-field">' +
                '          <label for="reg-email">Email (*)</label>' +
                '          <input type="email" id="reg-email" class="tz-input" placeholder="example@gmail.com" required>' +
                '        </div>' +
                '        <div class="tz-field">' +
                '          <label for="reg-phone">Số điện thoại (*)</label>' +
                '          <input type="tel" id="reg-phone" class="tz-input" placeholder="0901234567" required pattern="[0-9]{10,11}">' +
                '        </div>' +
                '      </div>' +
                '      <div class="tz-field">' +
                '        <label for="reg-password">Mật khẩu (* tối thiểu 6 ký tự)</label>' +
                '        <div class="tz-input-group">' +
                '          <input type="password" id="reg-password" class="tz-input" placeholder="Tạo mật khẩu mạnh" required minlength="6">' +
                '          <button type="button" class="tz-eye-btn" data-toggle-pwd="reg-password" aria-label="Hiện/ẩn mật khẩu"><i class="fa-regular fa-eye"></i></button>' +
                '        </div>' +
                '        <div class="pwd-strength-bar"><div class="pwd-strength-fill" id="reg-pwd-strength"></div></div>' +
                '        <small id="reg-pwd-hint" style="font-size:12px;color:var(--text-muted);display:block;margin-top:4px;">Mật khẩu sẽ được mã hóa bằng Salted SHA-256 trước khi lưu.</small>' +
                '      </div>' +
                '      <div class="tz-field">' +
                '        <label for="reg-confirm">Xác nhận mật khẩu (*)</label>' +
                '        <div class="tz-input-group">' +
                '          <input type="password" id="reg-confirm" class="tz-input" placeholder="Nhập lại mật khẩu" required minlength="6">' +
                '          <button type="button" class="tz-eye-btn" data-toggle-pwd="reg-confirm" aria-label="Hiện/ẩn mật khẩu"><i class="fa-regular fa-eye"></i></button>' +
                '        </div>' +
                '      </div>' +
                '      <button type="submit" class="btn btn-primary" style="width:100%;"><i class="fa-solid fa-user-plus"></i> Đăng Ký Tài Khoản</button>' +
                '    </form>' +
                '  </div>' +
                '</div>';

            bindGuestAuthEvents();
        }

        function bindGuestAuthEvents() {
            const feedbackEl = document.getElementById('auth-feedback');

            wrapper.querySelectorAll('[data-auth-tab]').forEach(function (tabBtn) {
                tabBtn.addEventListener('click', function () {
                    renderGuestAuthView(tabBtn.getAttribute('data-auth-tab'));
                });
            });

            wrapper.querySelectorAll('[data-toggle-pwd]').forEach(function (eyeBtn) {
                eyeBtn.addEventListener('click', function () {
                    const target = document.getElementById(eyeBtn.getAttribute('data-toggle-pwd'));
                    if (!target) return;
                    const isPwd = target.type === 'password';
                    target.type = isPwd ? 'text' : 'password';
                    eyeBtn.innerHTML = isPwd ? '<i class="fa-regular fa-eye-slash"></i>' : '<i class="fa-regular fa-eye"></i>';
                });
            });

            wrapper.querySelectorAll('.btn-demo-fill').forEach(function (fillBtn) {
                fillBtn.addEventListener('click', function () {
                    const emailEl = document.getElementById('login-email');
                    const pwdEl = document.getElementById('login-password');
                    if (emailEl) emailEl.value = fillBtn.getAttribute('data-fill-email');
                    if (pwdEl) pwdEl.value = fillBtn.getAttribute('data-fill-pwd');
                });
            });

            const openForgotBtn = document.getElementById('btn-open-forgot');
            if (openForgotBtn && forgotModal) {
                openForgotBtn.addEventListener('click', function () {
                    const loginEmail = document.getElementById('login-email');
                    const forgotEmail = document.getElementById('forgot-email-input');
                    if (loginEmail && forgotEmail && loginEmail.value.indexOf('@') !== -1) {
                        forgotEmail.value = loginEmail.value;
                    }
                    if (forgotFeedback) forgotFeedback.innerHTML = '';
                    forgotModal.classList.add('open');
                });
            }

            // Password strength meter
            const regPwd = document.getElementById('reg-password');
            const strengthBar = document.getElementById('reg-pwd-strength');
            const strengthHint = document.getElementById('reg-pwd-hint');
            if (regPwd && strengthBar) {
                regPwd.addEventListener('input', function () {
                    const val = regPwd.value;
                    let score = 0;
                    if (val.length >= 6) score++;
                    if (val.length >= 9) score++;
                    if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score++;
                    if (/[^A-Za-z0-9]/.test(val)) score++;

                    const widths = ['0%', '25%', '55%', '80%', '100%'];
                    const colors = ['#cbd5e1', '#ef4444', '#f59e0b', '#3b82f6', '#10b981'];
                    const labels = [
                        'Mật khẩu sẽ được mã hóa bằng Salted SHA-256 trước khi lưu.',
                        'Độ mạnh: Yếu (nên thêm chữ hoa, số hoặc ký tự đặc biệt)',
                        'Độ mạnh: Trung bình',
                        'Độ mạnh: Khá tốt',
                        'Độ mạnh: Rất mạnh (Salted SHA-256)'
                    ];
                    strengthBar.style.width = widths[score];
                    strengthBar.style.background = colors[score];
                    if (strengthHint) strengthHint.textContent = labels[score];
                });
            }

            // Login submit
            const loginForm = document.getElementById('login-form');
            if (loginForm) {
                loginForm.addEventListener('submit', async function (e) {
                    e.preventDefault();
                    const email = document.getElementById('login-email').value;
                    const password = document.getElementById('login-password').value;
                    const res = await TechZoneStore.login(email, password);
                    if (!res || !res.ok) {
                        if (feedbackEl) {
                            feedbackEl.innerHTML = '<div class="tz-alert tz-alert-error"><i class="fa-solid fa-circle-exclamation"></i><span>' + UI.escapeHtml((res && res.error) || 'Đăng nhập thất bại.') + '</span></div>';
                        }
                        UI.showToast((res && res.error) || 'Đăng nhập thất bại.', 'error');
                        return;
                    }

                    UI.showToast('Đăng nhập thành công! Chào ' + res.user.fullName, 'success');
                    UI.renderHeaderUserAction();
                    UI.updateCartBadge();

                    const safeRedirect = sanitizeRedirect(redirectTarget);
                    if (safeRedirect && !res.user.mustChangePassword) {
                        setTimeout(function () {
                            window.location.href = safeRedirect;
                        }, 450);
                    } else if (res.user.role === 'admin' && !safeRedirect && !res.user.mustChangePassword) {
                        setTimeout(function () {
                            window.location.href = 'admin.html';
                        }, 450);
                    } else {
                        await renderLoggedInAccountView(res.user);
                    }
                });
            }

            // Register submit
            const regForm = document.getElementById('register-form');
            if (regForm) {
                regForm.addEventListener('submit', async function (e) {
                    e.preventDefault();
                    const pwd = document.getElementById('reg-password').value;
                    const confirm = document.getElementById('reg-confirm').value;
                    if (pwd !== confirm) {
                        if (feedbackEl) {
                            feedbackEl.innerHTML = '<div class="tz-alert tz-alert-error"><i class="fa-solid fa-circle-exclamation"></i><span>Mật khẩu xác nhận không khớp.</span></div>';
                        }
                        return;
                    }

                    const res = await TechZoneStore.register({
                        fullName: document.getElementById('reg-name').value,
                        email: document.getElementById('reg-email').value,
                        phone: document.getElementById('reg-phone').value,
                        password: pwd
                    });

                    if (!res || !res.ok) {
                        if (feedbackEl) {
                            feedbackEl.innerHTML = '<div class="tz-alert tz-alert-error"><i class="fa-solid fa-circle-exclamation"></i><span>' + UI.escapeHtml((res && res.error) || 'Đăng ký thất bại.') + '</span></div>';
                        }
                        UI.showToast((res && res.error) || 'Đăng ký thất bại.', 'error');
                        return;
                    }

                    UI.showToast('Đăng ký thành công! Mật khẩu đã được mã hóa an toàn.', 'success');
                    UI.renderHeaderUserAction();
                    UI.updateCartBadge();

                    const safeRedirect = sanitizeRedirect(redirectTarget);
                    if (safeRedirect) {
                        setTimeout(function () {
                            window.location.href = safeRedirect;
                        }, 500);
                    } else {
                        await renderLoggedInAccountView(res.user);
                    }
                });
            }
        }

        let activeOrderFilter = 'all';

        function buildOrderCardHtml(order, user, statusLabels) {
            const itemsHtml = (order.items || []).map(function (it) {
                const reviewBtn = (order.status !== 'cancelled' && user.role !== 'admin')
                    ? '<a href="chi-tiet.html?id=' + encodeURIComponent(it.productId) + '#reviews-section" class="btn-demo-fill" style="text-decoration:none;"><i class="fa-solid fa-star"></i> Đánh giá SP</a>'
                    : '';
                return (
                    '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px dashed var(--border-color);flex-wrap:wrap;">' +
                    '  <div style="display:flex;align-items:center;gap:10px;">' +
                    '    <img src="' + UI.escapeHtml(UI.getAssetUrl(it.image)) + '" alt="" style="width:42px;height:42px;object-fit:contain;border-radius:6px;border:1px solid var(--border-color);background:#fff;padding:2px;">' +
                    '    <div>' +
                    '      <div style="font-size:13.5px;font-weight:700;">' + UI.escapeHtml(it.productName) + ' <span style="color:var(--text-muted);">x' + it.qty + '</span></div>' +
                    '      <div style="font-size:12px;color:var(--text-muted);">' + UI.escapeHtml(it.configLabel) + ' &bull; ' + UI.formatVND(it.unitPrice) + '</div>' +
                    '    </div>' +
                    '  </div>' +
                       reviewBtn +
                    '</div>'
                );
            }).join('');

            let paymentStatusHtml = '';
            if (order.paymentStatus === 'paid') {
                paymentStatusHtml = '<span class="status-badge status-completed"><i class="fa-solid fa-circle-check"></i> Đã thanh toán</span>';
            } else if (order.status === 'cancelled') {
                paymentStatusHtml = '<span class="status-badge status-cancelled">Đã hủy</span>';
            } else if (order.paymentStatus === 'pending_verification') {
                paymentStatusHtml = '<span class="status-badge status-pending"><i class="fa-solid fa-clock"></i> Chờ kiểm tra (30s-3 phút)</span>';
            } else if (order.paymentMethod === 'QR') {
                const qrLink = 'thanh-toan-qr.html?orderId=' + encodeURIComponent(order.id) +
                    (order.accessToken ? ('&token=' + encodeURIComponent(order.accessToken)) : '');
                paymentStatusHtml =
                    '<span class="status-badge status-awaiting-qr"><i class="fa-solid fa-qrcode"></i> Chờ chuyển khoản QR</span>' +
                    '<a href="' + qrLink + '" class="btn-demo-fill" style="text-decoration:none;margin-left:6px;"><i class="fa-solid fa-qrcode"></i> Quét mã QR</a>';
            } else {
                paymentStatusHtml = '<span class="status-badge status-unpaid-cod">Thanh toán khi nhận (COD)</span>';
            }

            const bankCode = (TechZoneStore.getBankInfo ? TechZoneStore.getBankInfo().bankCode : 'ACB');
            const payMethodDisplay = order.paymentMethod === 'QR' ? ('QR - ' + bankCode) : order.paymentMethod;
            const receiverParts = [order.customerName, order.customerPhone].filter(Boolean).map(UI.escapeHtml).join(' &bull; ');
            const voucherLine = order.voucherCode
                ? ' &bull; Voucher <code>' + UI.escapeHtml(order.voucherCode) + '</code> (-' + UI.formatVND(order.discountAmount || 0) + ')'
                : '';
            const shipLine = Number(order.shippingFee) > 0
                ? ' &bull; Phí ship: ' + UI.formatVND(order.shippingFee)
                : '';
            const noteLine = order.note
                ? '<div style="margin-top:4px;"><i class="fa-regular fa-note-sticky" style="color:var(--text-muted);width:16px;"></i> Ghi chú: ' + UI.escapeHtml(order.note) + '</div>'
                : '';

            return (
                '<div style="border:1px solid var(--border-color);border-radius:12px;padding:16px;margin-bottom:14px;background:#f8fafc;">' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap;">' +
                '    <div>' +
                '      <strong style="font-size:15px;">Đơn hàng #' + UI.escapeHtml(order.id) + '</strong>' +
                '      <span style="font-size:12.5px;color:var(--text-muted);margin-left:8px;">' + UI.escapeHtml(UI.formatDateVN(order.createdAt)) + '</span>' +
                '    </div>' +
                '    <span class="status-badge status-' + UI.escapeHtml(order.status) + '">' + UI.escapeHtml(statusLabels[order.status] || order.status) + '</span>' +
                '  </div>' +
                '  <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px;line-height:1.55;">' +
                '    <div><i class="fa-solid fa-location-dot" style="color:var(--primary);width:16px;"></i> <strong>' + receiverParts + '</strong> &mdash; ' + UI.escapeHtml(order.shippingAddress || '') + '</div>' +
                     noteLine +
                '  </div>' +
                   itemsHtml +
                '  <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid var(--border-color);margin-top:6px;font-size:13.5px;flex-wrap:wrap;gap:8px;">' +
                '    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                '      <span>Thanh toán: <strong>' + UI.escapeHtml(payMethodDisplay) + '</strong>' + shipLine + voucherLine + '</span>' +
                       paymentStatusHtml +
                '    </div>' +
                '    <span>Tổng tiền: <strong style="color:var(--accent);font-size:16px;">' + UI.formatVND(order.totalAmount) + '</strong></span>' +
                '  </div>' +
                '</div>'
            );
        }

        function filterUserOrders(orders, filterKey) {
            if (filterKey === 'completed') {
                return orders.filter(function (o) { return o.status === 'completed'; });
            }
            if (filterKey === 'active') {
                return orders.filter(function (o) { return o.status === 'pending' || o.status === 'shipping'; });
            }
            if (filterKey === 'cancelled') {
                return orders.filter(function (o) { return o.status === 'cancelled'; });
            }
            return orders;
        }

        async function renderLoggedInAccountView(user) {
            const bc = document.getElementById('auth-breadcrumb-label');
            if (bc) bc.textContent = 'Tài khoản của tôi';

            const initial = (user.fullName || 'U').trim().charAt(0).toUpperCase();
            const orders = await TechZoneStore.getUserOrders(user.id);
            const statusLabels = {
                pending: 'Chờ xác nhận',
                shipping: 'Đang giao hàng',
                completed: 'Hoàn thành',
                cancelled: 'Đã hủy'
            };

            const activeOrders = filterUserOrders(orders, 'active');
            const completedOrders = filterUserOrders(orders, 'completed');
            const cancelledOrders = filterUserOrders(orders, 'cancelled');
            const completedSpent = completedOrders.reduce(function (sum, o) {
                return sum + (Number(o.totalAmount) || 0);
            }, 0);

            function renderFilteredOrdersHtml() {
                const filtered = filterUserOrders(orders, activeOrderFilter);
                if (orders.length === 0) {
                    return (
                        '<div style="text-align:center;padding:30px 16px;background:#f8fafc;border-radius:12px;border:1px dashed var(--border-color);">' +
                        '  <i class="fa-solid fa-box-open" style="font-size:36px;color:#cbd5e1;margin-bottom:8px;"></i>' +
                        '  <p style="font-weight:600;color:var(--text-secondary);">Bạn chưa có đơn hàng nào.</p>' +
                        '  <a href="san-pham.html" class="btn btn-primary" style="margin-top:12px;padding:9px 18px;font-size:13.5px;">Mua sắm ngay</a>' +
                        '</div>'
                    );
                }
                if (filtered.length === 0) {
                    return (
                        '<div style="text-align:center;padding:24px 16px;background:#f8fafc;border-radius:12px;border:1px dashed var(--border-color);color:var(--text-secondary);">' +
                        '  Không có đơn hàng nào trong mục này.' +
                        '</div>'
                    );
                }
                return filtered.map(function (order) {
                    return buildOrderCardHtml(order, user, statusLabels);
                }).join('');
            }

            const orderSummaryHtml =
                '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:14px;">' +
                '  <div style="background:#f8fafc;border:1px solid var(--border-color);border-radius:10px;padding:10px 12px;">' +
                '    <div style="font-size:12px;color:var(--text-muted);">Tổng đơn đã đặt</div>' +
                '    <div style="font-size:18px;font-weight:800;color:var(--text-primary);">' + orders.length + ' đơn</div>' +
                '  </div>' +
                '  <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:10px 12px;">' +
                '    <div style="font-size:12px;color:#047857;">Đã hoàn thành</div>' +
                '    <div style="font-size:18px;font-weight:800;color:#065f46;">' + completedOrders.length + ' đơn</div>' +
                '  </div>' +
                '  <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:10px 12px;">' +
                '    <div style="font-size:12px;color:#1d4ed8;">Tổng chi tiêu hoàn thành</div>' +
                '    <div style="font-size:16px;font-weight:800;color:#1e40af;">' + UI.formatVND(completedSpent) + '</div>' +
                '  </div>' +
                '</div>' +
                '<div class="auth-tabs" style="margin-bottom:16px;">' +
                '  <button type="button" class="auth-tab-btn' + (activeOrderFilter === 'all' ? ' active' : '') + '" data-order-filter="all">Tất cả (' + orders.length + ')</button>' +
                '  <button type="button" class="auth-tab-btn' + (activeOrderFilter === 'active' ? ' active' : '') + '" data-order-filter="active">Đang xử lý (' + activeOrders.length + ')</button>' +
                '  <button type="button" class="auth-tab-btn' + (activeOrderFilter === 'completed' ? ' active' : '') + '" data-order-filter="completed">Đã hoàn thành (' + completedOrders.length + ')</button>' +
                '  <button type="button" class="auth-tab-btn' + (activeOrderFilter === 'cancelled' ? ' active' : '') + '" data-order-filter="cancelled">Đã hủy (' + cancelledOrders.length + ')</button>' +
                '</div>';

            const ordersHtml = renderFilteredOrdersHtml();

            const mustChangeBanner = user.mustChangePassword
                ? '<div class="tz-alert tz-alert-warning" style="margin-bottom:20px;">' +
                  '  <i class="fa-solid fa-triangle-exclamation"></i>' +
                  '  <div><strong>Tài khoản của bạn vừa được Admin cấp lại mật khẩu tạm thời!</strong> Vui lòng đổi sang mật khẩu cá nhân mới bên dưới để đảm bảo an toàn.</div>' +
                  '</div>'
                : '';

            const adminShortcut = user.role === 'admin'
                ? '<a href="admin.html" class="btn btn-primary" style="width:100%;margin-bottom:10px;"><i class="fa-solid fa-gauge-high"></i> Vào Trang Quản Trị &amp; Lợi Nhuận</a>'
                : '';

            wrapper.innerHTML =
                mustChangeBanner +
                '<div class="account-dashboard-grid">' +
                '  <div class="page-card account-profile-card">' +
                '    <div style="display:flex;align-items:center;gap:16px;margin-bottom:18px;">' +
                '      <div class="avatar-lg">' + UI.escapeHtml(initial) + '</div>' +
                '      <div>' +
                '        <h2 style="font-size:20px;font-weight:800;">' + UI.escapeHtml(user.fullName) + '</h2>' +
                '        <div style="font-size:13.5px;color:var(--text-secondary);">' + UI.escapeHtml(user.email) + '</div>' +
                '        <span class="status-badge ' + (user.role === 'admin' ? 'status-shipping' : 'status-completed') + '" style="margin-top:6px;">' +
                           (user.role === 'admin' ? 'Quản trị viên (Admin)' : ('Thành viên ' + UI.escapeHtml(TechZoneStore.getSiteSettings ? TechZoneStore.getSiteSettings().siteName : 'T-ZONE'))) +
                '        </span>' +
                '      </div>' +
                '    </div>' +
                '    <div style="font-size:13.5px;color:var(--text-secondary);background:#f8fafc;padding:12px 14px;border-radius:10px;border:1px solid var(--border-color);margin-bottom:16px;">' +
                '      <div><i class="fa-solid fa-phone" style="color:var(--primary);width:18px;"></i> SĐT: <strong>' + UI.escapeHtml(user.phone) + '</strong></div>' +
                '      <div style="margin-top:6px;"><i class="fa-solid fa-lock" style="color:var(--success);width:18px;"></i> Bảo mật: <strong>Salted SHA-256 (Đã mã hóa)</strong></div>' +
                '    </div>' +
                     adminShortcut +
                '    <button type="button" id="btn-account-logout" class="btn btn-outline" style="width:100%;margin-bottom:22px;border-color:var(--accent);color:var(--accent);">' +
                '      <i class="fa-solid fa-right-from-bracket"></i> Đăng Xuất' +
                '    </button>' +
                '    <div style="padding-top:18px;border-top:1px solid var(--border-color);">' +
                '      <h3 style="font-size:16px;font-weight:800;margin-bottom:12px;"><i class="fa-solid fa-key" style="color:var(--primary);"></i> Đổi Mật Khẩu</h3>' +
                '      <div id="change-pwd-feedback"></div>' +
                '      <form id="change-pwd-form">' +
                '        <div class="tz-field">' +
                '          <label for="old-pwd">Mật khẩu hiện tại (*)</label>' +
                '          <input type="password" id="old-pwd" class="tz-input" required>' +
                '        </div>' +
                '        <div class="tz-field">' +
                '          <label for="new-pwd">Mật khẩu mới (* tối thiểu 6 ký tự)</label>' +
                '          <input type="password" id="new-pwd" class="tz-input" required minlength="6">' +
                '        </div>' +
                '        <div class="tz-field">' +
                '          <label for="confirm-new-pwd">Nhập lại mật khẩu mới (*)</label>' +
                '          <input type="password" id="confirm-new-pwd" class="tz-input" required minlength="6">' +
                '        </div>' +
                '        <button type="submit" class="btn btn-primary" style="width:100%;"><i class="fa-solid fa-shield-halved"></i> Cập Nhật Mật Khẩu</button>' +
                '      </form>' +
                '    </div>' +
                '  </div>' +

                '  <div class="page-card">' +
                '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">' +
                '      <h2 class="section-title" style="font-size:20px;margin:0;">Lịch Sử Đơn Hàng &amp; Đánh Giá Thật</h2>' +
                '      <span style="font-size:13px;color:var(--text-muted);">Tổng: ' + orders.length + ' đơn hàng</span>' +
                '    </div>' +
                     orderSummaryHtml +
                '    <div id="account-orders-list">' +
                     ordersHtml +
                '    </div>' +
                '  </div>' +
                '</div>';

            wrapper.querySelectorAll('[data-order-filter]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    activeOrderFilter = btn.getAttribute('data-order-filter') || 'all';
                    wrapper.querySelectorAll('[data-order-filter]').forEach(function (b) {
                        b.classList.toggle('active', b === btn);
                    });
                    const listEl = document.getElementById('account-orders-list');
                    if (listEl) {
                        listEl.innerHTML = renderFilteredOrdersHtml();
                    }
                });
            });

            const logoutBtn = document.getElementById('btn-account-logout');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', async function () {
                    activeOrderFilter = 'all';
                    await TechZoneStore.logout();
                    UI.renderHeaderUserAction();
                    UI.updateCartBadge();
                    UI.showToast('Đã đăng xuất tài khoản.', 'info');
                    renderGuestAuthView('login');
                });
            }

            const changeForm = document.getElementById('change-pwd-form');
            const changeFeedback = document.getElementById('change-pwd-feedback');
            if (changeForm) {
                changeForm.addEventListener('submit', async function (e) {
                    e.preventDefault();
                    const oldPwd = document.getElementById('old-pwd').value;
                    const newPwd = document.getElementById('new-pwd').value;
                    const confirmPwd = document.getElementById('confirm-new-pwd').value;
                    if (newPwd !== confirmPwd) {
                        if (changeFeedback) {
                            changeFeedback.innerHTML = '<div class="tz-alert tz-alert-error"><i class="fa-solid fa-circle-exclamation"></i><span>Mật khẩu mới xác nhận không khớp.</span></div>';
                        }
                        return;
                    }
                    const res = await TechZoneStore.changePassword(oldPwd, newPwd);
                    if (!res || !res.ok) {
                        if (changeFeedback) {
                            changeFeedback.innerHTML = '<div class="tz-alert tz-alert-error"><i class="fa-solid fa-circle-exclamation"></i><span>' + UI.escapeHtml((res && res.error) || 'Không thể đổi mật khẩu.') + '</span></div>';
                        }
                        return;
                    }
                    UI.showToast('Đã đổi mật khẩu & mã hóa thành công!', 'success');
                    const updatedUser = TechZoneStore.getCurrentUser();
                    await renderLoggedInAccountView(updatedUser);
                });
            }
        }

        const currentUser = TechZoneStore.getCurrentUser();
        if (currentUser) {
            await renderLoggedInAccountView(currentUser);
        } else {
            renderGuestAuthView(initialTab);
        }

        UI.onSync(function () {
            const latestUser = TechZoneStore.getCurrentUser();
            if (latestUser) {
                renderLoggedInAccountView(latestUser);
            } else if (!document.getElementById('login-form')) {
                renderGuestAuthView('login');
            }
        });
    });
})();
