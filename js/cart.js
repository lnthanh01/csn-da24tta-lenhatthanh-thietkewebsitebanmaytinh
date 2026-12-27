/* ==========================================================================
   T-ZONE - CONTROLLER GIỎ HÀNG & THANH TOÁN (CART.JS)
   ========================================================================== */

(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', async function () {
        const container = document.getElementById('cart-main-content');
        if (!container || !window.TechZoneStore || !window.TechZoneUI) return;
        if (window.TechZoneApiReady) {
            try { await window.TechZoneApiReady; } catch (e) { /* ignore */ }
        }

        const UI = window.TechZoneUI;
        let appliedVoucherCode = '';
        const checkoutDraft = {
            name: '',
            phone: '',
            email: '',
            address: '',
            note: '',
            paymentMethod: 'COD',
            touched: false
        };

        function captureCheckoutDraft() {
            const form = document.getElementById('checkout-order-form');
            if (!form) return;
            const nameEl = document.getElementById('co-name');
            const phoneEl = document.getElementById('co-phone');
            const emailEl = document.getElementById('co-email');
            const addrEl = document.getElementById('co-address');
            const noteEl = document.getElementById('co-note');
            const payChecked = form.querySelector('input[name="co-payment"]:checked');
            checkoutDraft.name = nameEl ? nameEl.value : checkoutDraft.name;
            checkoutDraft.phone = phoneEl ? phoneEl.value : checkoutDraft.phone;
            checkoutDraft.email = emailEl ? emailEl.value : checkoutDraft.email;
            checkoutDraft.address = addrEl ? addrEl.value : checkoutDraft.address;
            checkoutDraft.note = noteEl ? noteEl.value : checkoutDraft.note;
            checkoutDraft.paymentMethod = payChecked ? payChecked.value : checkoutDraft.paymentMethod;
            checkoutDraft.touched = true;
        }

        const successModal = document.getElementById('order-success-modal');
        const successBody = document.getElementById('order-success-body');
        const successClose = document.getElementById('order-modal-close');

        if (successClose && successModal) {
            successClose.addEventListener('click', function () {
                successModal.classList.remove('open');
            });
            successModal.addEventListener('click', function (e) {
                if (e.target === successModal) successModal.classList.remove('open');
            });
        }

        async function renderCartPage() {
            captureCheckoutDraft();
            const items = TechZoneStore.getCartDetailed();
            UI.updateCartBadge();

            if (items.length === 0) {
                container.innerHTML =
                    '<div class="page-card" style="text-align:center;padding:56px 24px;">' +
                    '  <div style="font-size:64px;color:#cbd5e1;margin-bottom:16px;"><i class="fa-solid fa-cart-arrow-down"></i></div>' +
                    '  <h2 style="font-size:22px;font-weight:800;margin-bottom:8px;">Giỏ hàng của bạn đang trống</h2>' +
                    '  <p style="color:var(--text-secondary);margin-bottom:24px;">Hãy chọn cho mình chiếc Laptop Gaming, PC Đồ Họa hoặc Phụ kiện ưng ý nhất tại T-ZONE!</p>' +
                    '  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">' +
                    '    <a href="san-pham.html" class="btn btn-primary"><i class="fa-solid fa-laptop"></i> Khám phá sản phẩm ngay</a>' +
                    '    <a href="dang-nhap.html" class="btn btn-outline"><i class="fa-solid fa-clock-rotate-left"></i> Xem lịch sử đơn hàng</a>' +
                    '  </div>' +
                    '</div>';
                return;
            }

            const subtotal = items.reduce(function (sum, it) { return sum + it.lineTotal; }, 0);
            const shippingFee = subtotal >= 5000000 ? 0 : 50000;
            let discountAmount = 0;
            let voucherStatusHtml = '';

            if (appliedVoucherCode) {
                const vRes = await TechZoneStore.validateVoucher(appliedVoucherCode, subtotal, shippingFee);
                if (vRes && vRes.ok) {
                    discountAmount = vRes.discountAmount;
                    voucherStatusHtml =
                        '<div class="tz-alert tz-alert-success" style="margin-bottom:10px;padding:8px 12px;justify-content:space-between;align-items:center;">' +
                        '  <span><i class="fa-solid fa-ticket"></i> Đã áp dụng mã <strong>' + UI.escapeHtml(vRes.voucher.code) + '</strong> (-' + UI.formatVND(discountAmount) + ')</span>' +
                        '  <button type="button" id="btn-remove-voucher" style="background:none;border:none;color:#991b1b;font-weight:700;cursor:pointer;">Gỡ</button>' +
                        '</div>';
                } else {
                    appliedVoucherCode = '';
                    voucherStatusHtml =
                        '<div class="tz-alert tz-alert-warning" style="margin-bottom:10px;padding:8px 12px;">' +
                        '  <i class="fa-solid fa-triangle-exclamation"></i><span>' + UI.escapeHtml((vRes && vRes.error) || 'Mã giảm giá không hợp lệ.') + '</span>' +
                        '</div>';
                }
            }

            const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);
            const currentUser = TechZoneStore.getCurrentUser();
            const vouchers = TechZoneStore.getVouchers();
            const bank = TechZoneStore.getBankInfo ? TechZoneStore.getBankInfo() : (TechZoneStore.BANK_INFO || {
                bankCode: 'ACB',
                bankName: 'Ngân hàng TMCP Á Châu (ACB)',
                accountNumber: '27175251',
                accountName: 'LE NHAT THANH'
            });

            const rowsHtml = items.map(function (it) {
                const stockInfo = it.outOfStock
                    ? '<span style="color:var(--accent);font-weight:700;">Hết hàng</span>'
                    : '<span style="color:#059669;font-weight:600;">Kho còn ' + it.stock + ' sp</span>';
                const disabledAttr = it.outOfStock ? ' disabled' : '';

                return (
                    '<tr>' +
                    '  <td>' +
                    '    <a href="' + UI.getDetailUrl(it.productId) + '" class="cart-prod-thumb">' +
                    '      <img src="' + UI.escapeHtml(UI.getAssetUrl(it.image)) + '" alt="' + UI.escapeHtml(it.name) + '">' +
                    '    </a>' +
                    '  </td>' +
                    '  <td>' +
                    '    <a href="' + UI.getDetailUrl(it.productId) + '" class="cart-prod-name">' + UI.escapeHtml(it.name) + '</a>' +
                    '    <div class="cart-prod-meta">Cấu hình: <strong>' + UI.escapeHtml(it.configLabel) + '</strong></div>' +
                    '    <div class="cart-prod-meta">Đơn giá: ' + UI.formatVND(it.unitPrice) + ' &bull; ' + stockInfo + '</div>' +
                    '  </td>' +
                    '  <td>' +
                    '    <div class="cart-qty-stepper">' +
                    '      <button type="button" data-cart-minus="' + UI.escapeHtml(it.key) + '"' + disabledAttr + '>-</button>' +
                    '      <input type="text" value="' + it.qty + '" data-cart-input="' + UI.escapeHtml(it.key) + '" aria-label="Số lượng"' + disabledAttr + '>' +
                    '      <button type="button" data-cart-plus="' + UI.escapeHtml(it.key) + '"' + disabledAttr + '>+</button>' +
                    '    </div>' +
                    '  </td>' +
                    '  <td>' +
                    '    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
                    '      <span class="cart-line-total">' + UI.formatVND(it.lineTotal) + '</span>' +
                    '      <button type="button" class="btn-remove-cart-item" data-cart-remove="' + UI.escapeHtml(it.key) + '" title="Xóa sản phẩm"><i class="fa-solid fa-trash-can"></i></button>' +
                    '    </div>' +
                    '  </td>' +
                    '</tr>'
                );
            }).join('');

            const hasOutOfStock = items.some(function (it) { return it.outOfStock; });
            const outOfStockNoticeHtml = hasOutOfStock
                ? '<div class="tz-alert tz-alert-warning" style="margin-bottom:14px;">' +
                  '  <i class="fa-solid fa-triangle-exclamation"></i>' +
                  '  <span>Giỏ hàng có sản phẩm đã hết hàng. Vui lòng bấm biểu tượng thùng rác để xóa trước khi đặt hàng.</span>' +
                  '</div>'
                : '';

            const draftName = checkoutDraft.touched ? checkoutDraft.name : (currentUser ? currentUser.fullName : '');
            const draftPhone = checkoutDraft.touched ? checkoutDraft.phone : (currentUser ? currentUser.phone : '');
            const draftEmail = checkoutDraft.touched ? checkoutDraft.email : (currentUser ? currentUser.email : '');
            const draftAddr = checkoutDraft.touched ? checkoutDraft.address : '';
            const draftNote = checkoutDraft.touched ? checkoutDraft.note : '';
            const draftPay = checkoutDraft.paymentMethod || 'COD';
            const isQrSelected = draftPay === 'QR';
            const submitLabelHtml = isQrSelected
                ? '<i class="fa-solid fa-qrcode"></i> XÁC NHẬN &amp; QUÉT MÃ QR (' + UI.formatVND(totalAmount) + ')'
                : '<i class="fa-solid fa-lock"></i> ĐẶT HÀNG &amp; THANH TOÁN (' + UI.formatVND(totalAmount) + ')';

            const loginNoticeHtml = !currentUser
                ? '<div class="tz-alert tz-alert-info" style="margin-bottom:14px;">' +
                  '  <i class="fa-solid fa-user-shield"></i>' +
                  '  <span><a href="dang-nhap.html?redirect=gio-hang.html" style="font-weight:700;text-decoration:underline;">Đăng nhập</a> trước khi đặt hàng để lưu đơn vào lịch sử &amp; mở khóa đánh giá sản phẩm thật!</span>' +
                  '</div>'
                : '';

            container.innerHTML =
                '<div class="cart-checkout-layout">' +
                '  <!-- CỘT TRÁI: SẢN PHẨM ĐƯỢC THÊM VÀO GIỎ (WIREFRAME) -->' +
                '  <div class="page-card">' +
                '    <div class="cart-card-title">' +
                '      <span><i class="fa-solid fa-bag-shopping" style="color:var(--primary);"></i> Sản Phẩm Được Thêm Vào Giỏ (' + items.length + ')</span>' +
                '      <button type="button" id="btn-clear-cart" style="background:none;border:none;color:var(--accent);font-size:13px;font-weight:700;cursor:pointer;">' +
                '        <i class="fa-solid fa-trash"></i> Xóa toàn bộ' +
                '      </button>' +
                '    </div>' +
                '    <div class="cart-table-wrap">' +
                '      <table class="cart-table">' +
                '        <thead>' +
                '          <tr>' +
                '            <th>Ảnh sản phẩm</th>' +
                '            <th>Tên sản phẩm</th>' +
                '            <th>Số lượng</th>' +
                '            <th>Thành tiền</th>' +
                '          </tr>' +
                '        </thead>' +
                '        <tbody>' + rowsHtml + '</tbody>' +
                '      </table>' +
                '    </div>' +
                '    <div style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
                '      <a href="san-pham.html" class="btn btn-outline" style="padding:9px 18px;font-size:13.5px;"><i class="fa-solid fa-arrow-left"></i> Tiếp tục mua thêm</a>' +
                '      <span style="font-size:13px;color:var(--text-muted);"><i class="fa-solid fa-truck-fast" style="color:var(--success);"></i> Miễn phí giao hàng cho đơn từ 5.000.000₫</span>' +
                '    </div>' +
                '  </div>' +

                '  <!-- CỘT PHẢI: 2 KHỐI STACKED (WIREFRAME) -->' +
                '  <div class="cart-right-stack">' +
                '    <!-- PHẢI TRÊN: TÍNH TIỀN VÀ VOUCHER -->' +
                '    <div class="page-card">' +
                '      <div class="cart-card-title"><span><i class="fa-solid fa-ticket" style="color:var(--accent);"></i> Tính Tiền &amp; Voucher</span></div>' +
                '      <div class="voucher-input-row">' +
                '        <input type="text" id="voucher-code-input" class="tz-input" placeholder="Nhập mã giảm giá (VD: T-ZONE500)" value="' + UI.escapeHtml(appliedVoucherCode) + '">' +
                '        <button type="button" id="btn-apply-voucher" class="btn btn-primary" style="padding:10px 16px;font-size:13.5px;">Áp dụng</button>' +
                '      </div>' +
                '      <div class="voucher-chips">' +
                         vouchers.map(function (v) {
                             return '<button type="button" class="voucher-chip" data-voucher-pick="' + UI.escapeHtml(v.code) + '" title="' + UI.escapeHtml(v.title) + '">' + UI.escapeHtml(v.code) + '</button>';
                         }).join('') +
                '      </div>' +
                       voucherStatusHtml +
                '      <div class="summary-rows">' +
                '        <div class="summary-row"><span>Tạm tính (' + TechZoneStore.getCartCount() + ' sản phẩm)</span><strong>' + UI.formatVND(subtotal) + '</strong></div>' +
                '        <div class="summary-row"><span>Phí vận chuyển</span><strong>' + (shippingFee === 0 ? '<span style="color:var(--success);">Miễn phí</span>' : UI.formatVND(shippingFee)) + '</strong></div>' +
                '        <div class="summary-row"><span>Giảm giá Voucher</span><strong style="color:var(--success);">-' + UI.formatVND(discountAmount) + '</strong></div>' +
                '        <div class="summary-row total"><span>Tổng thanh toán</span><strong id="checkout-final-total">' + UI.formatVND(totalAmount) + '</strong></div>' +
                '      </div>' +
                '    </div>' +

                '    <!-- PHẢI DƯỚI: THÔNG TIN KHÁCH HÀNG VÀ HÌNH THỨC THANH TOÁN -->' +
                '    <div class="page-card">' +
                '      <div class="cart-card-title"><span><i class="fa-solid fa-address-card" style="color:var(--primary);"></i> Thông Tin Khách Hàng &amp; Thanh Toán</span></div>' +
                       loginNoticeHtml +
                       outOfStockNoticeHtml +
                '      <form id="checkout-order-form">' +
                '        <div class="tz-field">' +
                '          <label for="co-name">Họ và tên người nhận (*)</label>' +
                '          <input type="text" id="co-name" class="tz-input" placeholder="Nguyễn Văn A" value="' + UI.escapeHtml(draftName) + '" required minlength="2">' +
                '        </div>' +
                '        <div class="tz-form-grid">' +
                '          <div class="tz-field">' +
                '            <label for="co-phone">Số điện thoại (*)</label>' +
                '            <input type="tel" id="co-phone" class="tz-input" placeholder="0901234567" value="' + UI.escapeHtml(draftPhone) + '" required pattern="[0-9]{10,11}">' +
                '          </div>' +
                '          <div class="tz-field">' +
                '            <label for="co-email">Email (*)</label>' +
                '            <input type="email" id="co-email" class="tz-input" placeholder="example@gmail.com" value="' + UI.escapeHtml(draftEmail) + '" required>' +
                '          </div>' +
                '        </div>' +
                '        <div class="tz-field">' +
                '          <label for="co-address">Địa chỉ nhận hàng chi tiết (*)</label>' +
                '          <input type="text" id="co-address" class="tz-input" placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/TP" value="' + UI.escapeHtml(draftAddr) + '" required minlength="8">' +
                '        </div>' +
                '        <div class="tz-field">' +
                '          <label for="co-note">Ghi chú giao hàng / lắp đặt</label>' +
                '          <input type="text" id="co-note" class="tz-input" placeholder="VD: Giao giờ hành chính, cài sẵn phần mềm văn phòng..." value="' + UI.escapeHtml(draftNote) + '">' +
                '        </div>' +

                '        <label style="display:block;font-size:13.5px;font-weight:700;margin-bottom:6px;">Hình thức thanh toán (*)</label>' +
                '        <div class="payment-methods-list">' +
                '          <label class="payment-option-card">' +
                '            <input type="radio" name="co-payment" value="COD"' + (draftPay === 'COD' ? ' checked' : '') + '>' +
                '            <i class="fa-solid fa-money-bill-wave" style="color:var(--success);"></i>' +
                '            <span><strong>Thanh toán khi nhận hàng (COD)</strong> &bull; Kiểm tra máy trước khi trả tiền</span>' +
                '          </label>' +
                '          <label class="payment-option-card">' +
                '            <input type="radio" name="co-payment" value="QR"' + (draftPay === 'QR' ? ' checked' : '') + '>' +
                '            <i class="fa-solid fa-qrcode" style="color:var(--primary);"></i>' +
                '            <span><strong>Chuyển khoản ngân hàng QR Code (' + UI.escapeHtml(bank.bankCode) + ')</strong> &bull; Tạo mã VietQR tự động điền số tiền &amp; mã đơn</span>' +
                '          </label>' +
                '          <label class="payment-option-card">' +
                '            <input type="radio" name="co-payment" value="CARD"' + (draftPay === 'CARD' ? ' checked' : '') + '>' +
                '            <i class="fa-brands fa-cc-visa" style="color:#6366f1;"></i>' +
                '            <span><strong>Thẻ Visa / Mastercard / Napas</strong></span>' +
                '          </label>' +
                '          <label class="payment-option-card">' +
                '            <input type="radio" name="co-payment" value="INSTALLMENT"' + (draftPay === 'INSTALLMENT' ? ' checked' : '') + '>' +
                '            <i class="fa-solid fa-percent" style="color:var(--warning);"></i>' +
                '            <span><strong>Trả góp 0% lãi suất</strong> &bull; Duyệt hồ sơ qua CCCD / Thẻ tín dụng</span>' +
                '          </label>' +
                '        </div>' +

                '        <div class="qr-preview-box' + (isQrSelected ? ' active' : '') + '" id="qr-payment-preview">' +
                '          <div class="qr-mock-svg"><i class="fa-solid fa-qrcode"></i></div>' +
                '          <div style="font-size:13px;">' +
                '            <strong>Chuyển khoản Ngân hàng ' + UI.escapeHtml(bank.bankCode) + '</strong><br>' +
                '            STK: <code>' + UI.escapeHtml(bank.accountNumber) + '</code> &bull; Chủ TK: <strong>' + UI.escapeHtml(bank.accountName) + '</strong><br>' +
                '            Số tiền: <strong style="color:var(--accent);">' + UI.formatVND(totalAmount) + '</strong><br>' +
                '            <span style="color:var(--text-secondary);">Bấm xác nhận để chuyển sang trang quét mã QR thanh toán.</span>' +
                '          </div>' +
                '        </div>' +

                '        <button type="submit" id="btn-checkout-submit" class="btn btn-accent" style="width:100%;padding:14px;font-size:15.5px;"' + (hasOutOfStock ? ' disabled' : '') + '>' +
                           submitLabelHtml +
                '        </button>' +
                '      </form>' +
                '    </div>' +
                '  </div>' +
                '</div>';

            bindCartEvents(items, totalAmount);
        }

        function bindCartEvents(items, totalAmount) {
            container.querySelectorAll('[data-cart-minus]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const key = btn.getAttribute('data-cart-minus');
                    const item = items.find(function (i) { return i.key === key; });
                    if (!item) return;
                    if (item.qty <= 1) {
                        await TechZoneStore.removeCartItem(key);
                        UI.showToast('Đã xóa "' + item.name + '" khỏi giỏ hàng.', 'info');
                    } else {
                        await TechZoneStore.updateCartItemQty(key, item.qty - 1);
                    }
                    renderCartPage();
                });
            });

            container.querySelectorAll('[data-cart-plus]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const key = btn.getAttribute('data-cart-plus');
                    const item = items.find(function (i) { return i.key === key; });
                    if (!item) return;
                    const res = await TechZoneStore.updateCartItemQty(key, item.qty + 1);
                    if (res && !res.ok) UI.showToast(res.error, 'error');
                    renderCartPage();
                });
            });

            container.querySelectorAll('[data-cart-input]').forEach(function (inp) {
                inp.addEventListener('change', async function () {
                    const key = inp.getAttribute('data-cart-input');
                    const val = parseInt(inp.value, 10) || 1;
                    const res = await TechZoneStore.updateCartItemQty(key, val);
                    if (res && !res.ok) UI.showToast(res.error, 'error');
                    renderCartPage();
                });
            });

            container.querySelectorAll('[data-cart-remove]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const key = btn.getAttribute('data-cart-remove');
                    await TechZoneStore.removeCartItem(key);
                    UI.showToast('Đã xóa sản phẩm khỏi giỏ hàng.', 'info');
                    renderCartPage();
                });
            });

            const clearBtn = document.getElementById('btn-clear-cart');
            if (clearBtn) {
                clearBtn.addEventListener('click', async function () {
                    await TechZoneStore.clearCart();
                    appliedVoucherCode = '';
                    UI.showToast('Đã làm trống giỏ hàng.', 'info');
                    renderCartPage();
                });
            }

            const applyVoucherBtn = document.getElementById('btn-apply-voucher');
            const voucherInput = document.getElementById('voucher-code-input');
            if (applyVoucherBtn && voucherInput) {
                applyVoucherBtn.addEventListener('click', function () {
                    appliedVoucherCode = voucherInput.value.trim().toUpperCase();
                    renderCartPage();
                });
                voucherInput.addEventListener('keydown', function (ev) {
                    if (ev.key === 'Enter') {
                        ev.preventDefault();
                        appliedVoucherCode = voucherInput.value.trim().toUpperCase();
                        renderCartPage();
                    }
                });
            }

            const removeVoucherBtn = document.getElementById('btn-remove-voucher');
            if (removeVoucherBtn) {
                removeVoucherBtn.addEventListener('click', function () {
                    appliedVoucherCode = '';
                    renderCartPage();
                });
            }

            container.querySelectorAll('[data-voucher-pick]').forEach(function (chip) {
                chip.addEventListener('click', function () {
                    appliedVoucherCode = chip.getAttribute('data-voucher-pick');
                    renderCartPage();
                });
            });

            const qrBox = document.getElementById('qr-payment-preview');
            const submitBtn = document.getElementById('btn-checkout-submit');
            container.querySelectorAll('input[name="co-payment"]').forEach(function (radio) {
                radio.addEventListener('change', function () {
                    const isQr = radio.value === 'QR' && radio.checked;
                    if (qrBox) qrBox.classList.toggle('active', isQr);
                    if (submitBtn) {
                        submitBtn.innerHTML = isQr
                            ? '<i class="fa-solid fa-qrcode"></i> XÁC NHẬN &amp; QUÉT MÃ QR (' + UI.formatVND(totalAmount) + ')'
                            : '<i class="fa-solid fa-lock"></i> ĐẶT HÀNG &amp; THANH TOÁN (' + UI.formatVND(totalAmount) + ')';
                    }
                });
            });

            const checkoutForm = document.getElementById('checkout-order-form');
            if (checkoutForm) {
                checkoutForm.addEventListener('submit', async function (e) {
                    e.preventDefault();
                    const paymentChecked = checkoutForm.querySelector('input[name="co-payment"]:checked');
                    const chosenPayment = paymentChecked ? paymentChecked.value : 'COD';
                    if (submitBtn) submitBtn.disabled = true;
                    const res = await TechZoneStore.createOrder({
                        customerName: document.getElementById('co-name').value,
                        customerPhone: document.getElementById('co-phone').value,
                        customerEmail: document.getElementById('co-email').value,
                        shippingAddress: document.getElementById('co-address').value,
                        note: document.getElementById('co-note').value,
                        paymentMethod: chosenPayment,
                        voucherCode: appliedVoucherCode
                    });

                    if (!res || !res.ok) {
                        if (submitBtn) submitBtn.disabled = false;
                        UI.showToast((res && res.error) || 'Không thể đặt hàng.', 'error');
                        return;
                    }

                    appliedVoucherCode = '';
                    checkoutDraft.name = '';
                    checkoutDraft.phone = '';
                    checkoutDraft.email = '';
                    checkoutDraft.address = '';
                    checkoutDraft.note = '';
                    checkoutDraft.paymentMethod = 'COD';
                    checkoutDraft.touched = false;

                    if (chosenPayment === 'QR') {
                        const ordToken = res.order.accessToken || '';
                        try {
                            sessionStorage.setItem('techzone_last_qr_order', res.order.id);
                            if (ordToken) sessionStorage.setItem('techzone_last_qr_token', ordToken);
                        } catch (err) { /* ignore */ }
                        const tokenParam = ordToken ? ('&token=' + encodeURIComponent(ordToken)) : '';
                        window.location.href = 'thanh-toan-qr.html?orderId=' + encodeURIComponent(res.order.id) + tokenParam;
                        return;
                    }

                    UI.showToast('Đặt hàng thành công #' + res.order.id + '!', 'success');
                    showOrderSuccessModal(res.order);
                    renderCartPage();
                });
            }
        }

        function showOrderSuccessModal(order) {
            if (!successModal || !successBody) return;
            const currentUser = TechZoneStore.getCurrentUser();
            const itemsListHtml = (order.items || []).map(function (it) {
                const reviewAction = (currentUser && currentUser.role !== 'admin')
                    ? '<a href="chi-tiet.html?id=' + encodeURIComponent(it.productId) + '#reviews-section" class="btn-demo-fill" style="text-decoration:none;"><i class="fa-solid fa-star"></i> Đánh giá SP</a>'
                    : '';
                return (
                    '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--border-color);">' +
                    '  <div>' +
                    '    <strong style="font-size:13.5px;">' + UI.escapeHtml(it.productName) + ' x' + it.qty + '</strong>' +
                    '    <div style="font-size:12px;color:var(--text-muted);">' + UI.escapeHtml(it.configLabel) + '</div>' +
                    '  </div>' +
                    '  <div style="display:flex;align-items:center;gap:8px;">' +
                    '    <strong>' + UI.formatVND(it.unitPrice * it.qty) + '</strong>' +
                         reviewAction +
                    '  </div>' +
                    '</div>'
                );
            }).join('');

            successBody.innerHTML =
                '<div class="tz-alert tz-alert-success">' +
                '  <i class="fa-solid fa-receipt"></i>' +
                '  <div>Cảm ơn <strong>' + UI.escapeHtml(order.customerName) + '</strong>! Đơn hàng <strong>#' + UI.escapeHtml(order.id) + '</strong> đã được ghi nhận và trừ tồn kho thành công.</div>' +
                '</div>' +
                '<div style="font-size:13.5px;margin-bottom:14px;line-height:1.7;">' +
                '  <div><strong>Người nhận:</strong> ' + UI.escapeHtml(order.customerName) + ' - ' + UI.escapeHtml(order.customerPhone) + '</div>' +
                '  <div><strong>Địa chỉ:</strong> ' + UI.escapeHtml(order.shippingAddress) + '</div>' +
                '  <div><strong>Thanh toán:</strong> ' + UI.escapeHtml(order.paymentMethod) + '</div>' +
                '</div>' +
                '<div style="background:#f8fafc;border:1px solid var(--border-color);border-radius:10px;padding:12px 14px;margin-bottom:16px;">' +
                '  <div style="font-weight:700;font-size:13px;margin-bottom:6px;">CHI TIẾT SẢN PHẨM ĐÃ ĐẶT</div>' +
                   itemsListHtml +
                '  <div style="display:flex;justify-content:space-between;padding-top:10px;font-size:15px;font-weight:800;">' +
                '    <span>Tổng thanh toán</span>' +
                '    <span style="color:var(--accent);">' + UI.formatVND(order.totalAmount) + '</span>' +
                '  </div>' +
                '</div>' +
                '<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;">' +
                '  <a href="san-pham.html" class="btn btn-outline" style="padding:9px 16px;font-size:13.5px;">Tiếp tục mua sắm</a>' +
                '  <a href="dang-nhap.html" class="btn btn-primary" style="padding:9px 16px;font-size:13.5px;">Xem đơn hàng &amp; Đánh giá</a>' +
                '</div>';

            successModal.classList.add('open');
        }

        renderCartPage();
        UI.onSync(function () {
            renderCartPage();
        });
    });
})();
