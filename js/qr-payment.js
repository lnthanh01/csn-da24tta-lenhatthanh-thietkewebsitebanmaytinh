/* ==========================================================================
   T-ZONE - TRANG THANH TOÁN VIETQR ACB & TẠO MÃ QR CHUẨN EMVCO (QR-PAYMENT.JS)
   ========================================================================== */

(function () {
    'use strict';

    // ==================== VIETQR EMVCO PAYLOAD (NAPAS 24/7) ====================
    function crc16ccitt(str) {
        let crc = 0xffff;
        for (let i = 0; i < str.length; i++) {
            crc ^= str.charCodeAt(i) << 8;
            for (let j = 0; j < 8; j++) {
                crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
                crc &= 0xffff;
            }
        }
        return crc.toString(16).toUpperCase().padStart(4, '0');
    }

    function tlv(id, value) {
        const str = String(value);
        return id + String(str.length).padStart(2, '0') + str;
    }

    function buildVietQRPayload(opts) {
        const bankInfo = tlv('00', opts.bankBin) + tlv('01', opts.accountNumber);
        const consumerInfo = tlv('00', 'A000000727') + tlv('01', bankInfo) + tlv('02', 'QRIBFTTA');
        const amountInt = Math.max(0, Math.round(Number(opts.amount) || 0));

        let payload = tlv('00', '01') + tlv('01', amountInt > 0 ? '12' : '11') + tlv('38', consumerInfo) + tlv('53', '704');
        if (amountInt > 0) {
            payload += tlv('54', String(amountInt));
        }
        payload += tlv('58', 'VN');
        if (opts.purpose) {
            payload += tlv('62', tlv('08', String(opts.purpose).slice(0, 50)));
        }
        payload += '6304';
        return payload + crc16ccitt(payload);
    }

    // ==================== PURE-JS ISO 18004 QR CODE SVG ENCODER ====================
    const GF_EXP = new Uint8Array(512);
    const GF_LOG = new Uint8Array(256);
    (function initGaloisTables() {
        let x = 1;
        for (let i = 0; i < 255; i++) {
            GF_EXP[i] = x;
            GF_EXP[i + 255] = x;
            GF_LOG[x] = i;
            x <<= 1;
            if (x & 0x100) x ^= 0x11d;
        }
    })();

    function gfMul(a, b) {
        return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
    }

    function rsEncode(data, ecLen) {
        let poly = [1];
        for (let i = 0; i < ecLen; i++) {
            const next = new Array(poly.length + 1).fill(0);
            for (let j = 0; j < poly.length; j++) {
                next[j] ^= poly[j];
                next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
            }
            poly = next;
        }
        const res = new Uint8Array(data.length + ecLen);
        res.set(data);
        for (let i = 0; i < data.length; i++) {
            const factor = res[i];
            if (factor !== 0) {
                for (let j = 0; j < poly.length; j++) {
                    res[i + j] ^= gfMul(poly[j], factor);
                }
            }
        }
        return Array.from(res.slice(data.length));
    }

    // ISO/IEC 18004:2015 Error Correction Level M specs (Versions 1..10)
    const QR_SPECS_M = [
        [1, 26, 10, [[1, 16]]],
        [2, 44, 16, [[1, 28]]],
        [3, 70, 26, [[1, 44]]],
        [4, 100, 18, [[2, 32]]],
        [5, 134, 24, [[2, 43]]],
        [6, 172, 16, [[4, 27]]],
        [7, 196, 18, [[4, 31]]],
        [8, 242, 22, [[2, 38], [2, 39]]],
        [9, 292, 22, [[3, 36], [2, 37]]],
        [10, 346, 26, [[4, 43], [1, 44]]]
    ];

    function utf8Bytes(text) {
        if (typeof TextEncoder !== 'undefined') {
            return Array.from(new TextEncoder().encode(String(text)));
        }
        const encoded = unescape(encodeURIComponent(String(text)));
        const out = [];
        for (let i = 0; i < encoded.length; i++) out.push(encoded.charCodeAt(i));
        return out;
    }

    function encodeQRMatrix(text) {
        const bytes = utf8Bytes(text);
        let spec = null;
        for (let i = 0; i < QR_SPECS_M.length; i++) {
            const sp = QR_SPECS_M[i];
            const cap = sp[3].reduce(function (sum, g) { return sum + g[0] * g[1]; }, 0);
            const headerBits = 4 + (sp[0] >= 10 ? 16 : 8);
            if (headerBits + bytes.length * 8 <= cap * 8) {
                spec = sp;
                break;
            }
        }
        if (!spec) throw new Error('QR payload exceeds supported length');

        const version = spec[0];
        const ecPerBlock = spec[2];
        const groups = spec[3];
        const dataCap = groups.reduce(function (sum, g) { return sum + g[0] * g[1]; }, 0);

        const bits = [];
        function pushBits(val, len) {
            for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
        }

        pushBits(4, 4); // Byte mode
        pushBits(bytes.length, version >= 10 ? 16 : 8);
        for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

        const maxBits = dataCap * 8;
        for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
        while (bits.length % 8 !== 0) bits.push(0);
        const padBytes = [0xec, 0x11];
        let padIdx = 0;
        while (bits.length < maxBits) {
            pushBits(padBytes[padIdx % 2], 8);
            padIdx++;
        }

        const dataCodewords = [];
        for (let i = 0; i < bits.length; i += 8) {
            let cw = 0;
            for (let j = 0; j < 8; j++) cw = (cw << 1) | bits[i + j];
            dataCodewords.push(cw);
        }

        const blocks = [];
        let offset = 0;
        for (let g = 0; g < groups.length; g++) {
            const cnt = groups[g][0];
            const dcw = groups[g][1];
            for (let b = 0; b < cnt; b++) {
                const slice = dataCodewords.slice(offset, offset + dcw);
                offset += dcw;
                blocks.push({ data: slice, ec: rsEncode(slice, ecPerBlock) });
            }
        }

        const interleaved = [];
        const maxDataLen = Math.max.apply(null, blocks.map(function (b) { return b.data.length; }));
        for (let i = 0; i < maxDataLen; i++) {
            for (let b = 0; b < blocks.length; b++) {
                if (i < blocks[b].data.length) interleaved.push(blocks[b].data[i]);
            }
        }
        for (let i = 0; i < ecPerBlock; i++) {
            for (let b = 0; b < blocks.length; b++) {
                interleaved.push(blocks[b].ec[i]);
            }
        }

        const finalBits = [];
        for (let i = 0; i < interleaved.length; i++) {
            for (let j = 7; j >= 0; j--) finalBits.push((interleaved[i] >>> j) & 1);
        }

        const size = 17 + 4 * version;
        const mat = [];
        const isFunc = [];
        for (let r = 0; r < size; r++) {
            mat.push(new Int8Array(size).fill(-1));
            isFunc.push(new Uint8Array(size));
        }

        function setFunc(r, c, dark) {
            mat[r][c] = dark ? 1 : 0;
            isFunc[r][c] = 1;
        }

        function drawFinder(r0, c0) {
            for (let dr = -1; dr <= 7; dr++) {
                for (let dc = -1; dc <= 7; dc++) {
                    const r = r0 + dr;
                    const c = c0 + dc;
                    if (r < 0 || r >= size || c < 0 || c >= size) continue;
                    const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
                    const dark = inOuter && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
                    setFunc(r, c, dark);
                }
            }
        }

        drawFinder(0, 0);
        drawFinder(0, size - 7);
        drawFinder(size - 7, 0);

        for (let i = 8; i < size - 8; i++) {
            setFunc(6, i, i % 2 === 0);
            setFunc(i, 6, i % 2 === 0);
        }
        setFunc(size - 8, 8, 1);

        const alignCoords = version === 1 ? [] : (version <= 6 ? [6, size - 7] : [6, (size - 13) / 2 + 6, size - 7]);
        for (let i = 0; i < alignCoords.length; i++) {
            for (let j = 0; j < alignCoords.length; j++) {
                const ar = alignCoords[i];
                const ac = alignCoords[j];
                if ((ar === 6 && ac === 6) || (ar === 6 && ac === size - 7) || (ar === size - 7 && ac === 6)) continue;
                for (let dr = -2; dr <= 2; dr++) {
                    for (let dc = -2; dc <= 2; dc++) {
                        setFunc(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
                    }
                }
            }
        }

        for (let i = 0; i <= 8; i++) {
            if (i !== 6) {
                isFunc[8][i] = 1;
                isFunc[i][8] = 1;
            }
            if (i < 8) isFunc[8][size - 1 - i] = 1;
            if (i < 7) isFunc[size - 1 - i][8] = 1;
        }

        if (version >= 7) {
            let vd = version << 12;
            for (let i = 17; i >= 12; i--) {
                if ((vd >>> i) & 1) vd ^= (0x1f25 << (i - 12));
            }
            const verBits = (version << 12) | vd;
            for (let i = 0; i < 18; i++) {
                const bit = (verBits >>> i) & 1;
                const a = Math.floor(i / 3);
                const b = i % 3;
                setFunc(a, size - 11 + b, bit);
                setFunc(size - 11 + b, a, bit);
            }
        }

        let bitIdx = 0;
        let dir = -1;
        for (let right = size - 1; right >= 1; right -= 2) {
            if (right === 6) right = 5;
            for (let vert = 0; vert < size; vert++) {
                const r = dir === -1 ? (size - 1 - vert) : vert;
                for (let j = 0; j < 2; j++) {
                    const c = right - j;
                    if (!isFunc[r][c]) {
                        mat[r][c] = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
                    }
                }
            }
            dir = -dir;
        }

        const maskPredicates = [
            function (r, c) { return (r + c) % 2 === 0; },
            function (r, c) { return r % 2 === 0; },
            function (r, c) { return c % 3 === 0; },
            function (r, c) { return (r + c) % 3 === 0; },
            function (r, c) { return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; },
            function (r, c) { return ((r * c) % 2 + (r * c) % 3) === 0; },
            function (r, c) { return (((r * c) % 2 + (r * c) % 3) % 2) === 0; },
            function (r, c) { return (((r + c) % 2 + (r * c) % 3) % 2) === 0; }
        ];

        function applyFormatInfo(grid, maskId) {
            const data = (0 << 3) | maskId; // EC Level M = 00
            let fd = data << 10;
            for (let i = 14; i >= 10; i--) {
                if ((fd >>> i) & 1) fd ^= (0x537 << (i - 10));
            }
            const fmt = ((data << 10) | fd) ^ 0x5412;
            for (let i = 0; i < 6; i++) grid[8][i] = (fmt >>> (14 - i)) & 1;
            grid[8][7] = (fmt >>> 8) & 1;
            grid[8][8] = (fmt >>> 7) & 1;
            grid[7][8] = (fmt >>> 6) & 1;
            for (let i = 9; i < 15; i++) grid[14 - i][8] = (fmt >>> (14 - i)) & 1;
            for (let i = 0; i < 7; i++) grid[size - 1 - i][8] = (fmt >>> (14 - i)) & 1;
            for (let i = 7; i < 15; i++) grid[8][size - 15 + i] = (fmt >>> (14 - i)) & 1;
        }

        function scoreGrid(grid) {
            let score = 0;
            for (let r = 0; r < size; r++) {
                let run = 1;
                for (let c = 1; c < size; c++) {
                    if (grid[r][c] === grid[r][c - 1]) run++;
                    else { if (run >= 5) score += 3 + (run - 5); run = 1; }
                }
                if (run >= 5) score += 3 + (run - 5);
            }
            for (let c = 0; c < size; c++) {
                let run = 1;
                for (let r = 1; r < size; r++) {
                    if (grid[r][c] === grid[r - 1][c]) run++;
                    else { if (run >= 5) score += 3 + (run - 5); run = 1; }
                }
                if (run >= 5) score += 3 + (run - 5);
            }
            for (let r = 0; r < size - 1; r++) {
                for (let c = 0; c < size - 1; c++) {
                    const b = grid[r][c];
                    if (b === grid[r][c + 1] && b === grid[r + 1][c] && b === grid[r + 1][c + 1]) score += 3;
                }
            }
            return score;
        }

        let bestGrid = null;
        let bestScore = Infinity;
        for (let m = 0; m < 8; m++) {
            const pred = maskPredicates[m];
            const g = mat.map(function (row, r) {
                return row.map(function (val, c) {
                    return (!isFunc[r][c] && pred(r, c)) ? (val ^ 1) : val;
                });
            });
            applyFormatInfo(g, m);
            const sc = scoreGrid(g);
            if (sc < bestScore) {
                bestScore = sc;
                bestGrid = g;
            }
        }
        return bestGrid;
    }

    function renderQRCodeSVG(text) {
        const grid = encodeQRMatrix(text);
        const size = grid.length;
        const margin = 4;
        const viewSize = size + margin * 2;
        const paths = [];
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (grid[r][c] === 1) {
                    paths.push('M' + (c + margin) + ',' + (r + margin) + 'h1v1h-1z');
                }
            }
        }
        return (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + viewSize + ' ' + viewSize + '" role="img" aria-label="Mã QR thanh toán ACB VietQR">' +
            '  <rect width="' + viewSize + '" height="' + viewSize + '" fill="#ffffff"/>' +
            '  <path d="' + paths.join('') + '" fill="#0f172a"/>' +
            '</svg>'
        );
    }

    function copyTextToClipboard(text, UI) {
        const val = String(text || '');
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(val).then(function () {
                UI.showToast('Đã sao chép: ' + val, 'success');
            }).catch(function () {
                fallbackCopy(val, UI);
            });
            return;
        }
        fallbackCopy(val, UI);
    }

    function fallbackCopy(val, UI) {
        try {
            const ta = document.createElement('textarea');
            ta.value = val;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            UI.showToast('Đã sao chép: ' + val, 'success');
        } catch (err) {
            UI.showToast('Không thể sao chép tự động, vui lòng sao chép thủ công.', 'info');
        }
    }

    // ==================== PAGE CONTROLLER ====================
    document.addEventListener('DOMContentLoaded', async function () {
        const root = document.getElementById('qr-payment-root');
        if (!root || !window.TechZoneStore || !window.TechZoneUI) return;
        if (window.TechZoneApiReady) {
            try { await window.TechZoneApiReady; } catch (e) { /* ignore */ }
        }

        const UI = window.TechZoneUI;
        const POLL_INTERVAL_MS = 6000;
        let pollTimer = null;
        let pollBusy = false;
        let lastKnownPaymentStatus = '';
        let lastKnownOrderStatus = '';

        function resolveOrderId() {
            const params = new URLSearchParams(window.location.search);
            const fromQuery = params.get('orderId');
            if (fromQuery) return fromQuery;
            try {
                return sessionStorage.getItem('techzone_last_qr_order') || '';
            } catch (err) {
                return '';
            }
        }

        function resolveOrderToken() {
            const params = new URLSearchParams(window.location.search);
            const fromQuery = params.get('token');
            if (fromQuery) return fromQuery;
            try {
                return sessionStorage.getItem('techzone_last_qr_token') || '';
            } catch (err) {
                return '';
            }
        }

        function stopPolling() {
            if (pollTimer) {
                clearInterval(pollTimer);
                pollTimer = null;
            }
        }

        function formatNowTime() {
            const d = new Date();
            return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        }

        async function checkOrderStatusTick(isManual) {
            if (pollBusy) return;
            if (!isManual && document.hidden) return;
            const orderId = resolveOrderId();
            const token = resolveOrderToken();
            if (!orderId) return;

            pollBusy = true;
            const checkBtn = document.getElementById('btn-check-qr-status');
            if (isManual && checkBtn) {
                checkBtn.disabled = true;
                checkBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang kiểm tra...';
            }
            try {
                const latest = await TechZoneStore.getOrderById(orderId, token);
                if (!latest) return;

                const statusChanged = latest.paymentStatus !== lastKnownPaymentStatus || latest.status !== lastKnownOrderStatus;
                if (statusChanged) {
                    if (latest.paymentStatus === 'paid' && lastKnownPaymentStatus !== 'paid') {
                        UI.showToast('Đơn hàng #' + latest.id + ' đã được xác nhận thanh toán thành công!', 'success');
                    } else if (latest.status === 'cancelled' && lastKnownOrderStatus !== 'cancelled') {
                        UI.showToast('Đơn hàng #' + latest.id + ' đã bị hủy.', 'error');
                    }
                    await renderPage(latest);
                    return;
                }

                const timeEl = document.getElementById('qr-poll-time');
                if (timeEl) timeEl.textContent = formatNowTime();
                if (isManual) {
                    UI.showToast('Trạng thái đơn hàng hiện chưa thay đổi. Hệ thống vẫn đang tự động theo dõi.', 'info');
                }
            } finally {
                pollBusy = false;
                const btnAfter = document.getElementById('btn-check-qr-status');
                if (isManual && btnAfter) {
                    btnAfter.disabled = false;
                    btnAfter.innerHTML = '<i class="fa-solid fa-rotate"></i> Kiểm tra trạng thái ngay';
                }
            }
        }

        function ensurePollingActive(order) {
            const shouldPoll = Boolean(order && order.status !== 'cancelled' && order.paymentStatus !== 'paid');
            if (!shouldPoll) {
                stopPolling();
                return;
            }
            if (!pollTimer) {
                pollTimer = setInterval(function () {
                    checkOrderStatusTick(false);
                }, POLL_INTERVAL_MS);
            }
        }

        async function renderPage(prefetchedOrder) {
            const bank = TechZoneStore.getBankInfo ? TechZoneStore.getBankInfo() : (TechZoneStore.BANK_INFO || {
                bankCode: 'ACB',
                bankName: 'Ngân hàng TMCP Á Châu (ACB)',
                bankBin: '970416',
                accountNumber: '27175251',
                accountName: 'LE NHAT THANH'
            });
            const orderId = resolveOrderId();
            const orderToken = resolveOrderToken();
            const order = prefetchedOrder || (orderId ? await TechZoneStore.getOrderById(orderId, orderToken) : null);

            if (!order) {
                stopPolling();
                root.innerHTML =
                    '<div class="page-card empty-state-box">' +
                    '  <i class="fa-solid fa-qrcode"></i>' +
                    '  <h2>Không tìm thấy hoặc không có quyền xem đơn hàng QR</h2>' +
                    '  <p style="color:var(--text-secondary);margin-bottom:24px;">Đơn hàng không tồn tại, đường dẫn thiếu mã bảo mật hoặc bạn cần đăng nhập đúng tài khoản đặt hàng.</p>' +
                    '  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">' +
                    '    <a href="gio-hang.html" class="btn btn-outline"><i class="fa-solid fa-cart-shopping"></i> Về giỏ hàng</a>' +
                    '    <a href="dang-nhap.html" class="btn btn-primary"><i class="fa-solid fa-receipt"></i> Đăng nhập xem đơn hàng</a>' +
                    '  </div>' +
                    '</div>';
                return;
            }

            lastKnownPaymentStatus = order.paymentStatus || '';
            lastKnownOrderStatus = order.status || '';

            const qrPayload = buildVietQRPayload({
                bankBin: bank.bankBin,
                accountNumber: bank.accountNumber,
                amount: order.totalAmount,
                purpose: order.id
            });
            const qrSvg = renderQRCodeSVG(qrPayload);

            const pollingStripHtml =
                '<div class="qr-polling-bar" style="margin-top:12px;padding:10px 14px;border-radius:10px;background:#f8fafc;border:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12.5px;color:var(--text-secondary);">' +
                '  <span><i class="fa-solid fa-circle-dot" style="color:#10b981;margin-right:6px;"></i>Tự động kiểm tra trạng thái mỗi 6 giây &bull; Cập nhật lúc <strong id="qr-poll-time">' + formatNowTime() + '</strong></span>' +
                '  <button type="button" id="btn-check-qr-status" class="qr-copy-btn"><i class="fa-solid fa-rotate"></i> Kiểm tra trạng thái ngay</button>' +
                '</div>';

            let statusAreaHtml = '';
            if (order.status === 'cancelled') {
                statusAreaHtml =
                    '<div class="tz-alert tz-alert-error">' +
                    '  <i class="fa-solid fa-circle-xmark"></i>' +
                    '  <div><strong>Đơn hàng #' + UI.escapeHtml(order.id) + ' đã bị hủy.</strong> Vui lòng không thực hiện chuyển khoản cho đơn hàng này.</div>' +
                    '</div>';
            } else if (order.paymentStatus === 'paid') {
                statusAreaHtml =
                    '<div class="tz-alert tz-alert-success" id="qr-status-banner">' +
                    '  <i class="fa-solid fa-circle-check"></i>' +
                    '  <div>' +
                    '    <strong>Đơn hàng đã thanh toán thành công!</strong><br>' +
                    '    Nhân viên đã xác nhận nhận được số tiền <strong>' + UI.formatVND(order.totalAmount) + '</strong> vào tài khoản ' + UI.escapeHtml(bank.bankCode) + '.' +
                         (order.paymentVerifiedAt ? ' (' + UI.escapeHtml(UI.formatDateVN(order.paymentVerifiedAt)) + ')' : '') +
                    '  </div>' +
                    '</div>';
            } else if (order.paymentStatus === 'pending_verification') {
                statusAreaHtml =
                    '<div class="tz-alert tz-alert-warning" id="qr-status-banner">' +
                    '  <i class="fa-solid fa-clock"></i>' +
                    '  <div>' +
                    '    <strong>Vui lòng chờ 30s-3 phút để nhân viên kiểm tra</strong><br>' +
                    '    Hệ thống đã ghi nhận bạn xác nhận chuyển tiền cho đơn <strong>#' + UI.escapeHtml(order.id) + '</strong>' +
                         (order.paymentConfirmedAt ? ' lúc ' + UI.escapeHtml(UI.formatDateVN(order.paymentConfirmedAt)) : '') +
                    '. Trang này sẽ <strong>tự động chuyển sang Đã thanh toán</strong> ngay khi nhân viên xác nhận.' +
                    '  </div>' +
                    '</div>' +
                    pollingStripHtml;
            } else {
                statusAreaHtml =
                    '<div class="tz-alert tz-alert-info" id="qr-status-banner">' +
                    '  <i class="fa-solid fa-circle-info"></i>' +
                    '  <div>Sau khi quét mã và hoàn tất chuyển khoản trên ứng dụng ngân hàng, vui lòng bấm nút <strong>"Xác nhận đã chuyển tiền"</strong> bên dưới.</div>' +
                    '</div>' +
                    '<button type="button" id="btn-confirm-transfer" class="btn btn-accent" style="width:100%;padding:14px;font-size:15.5px;">' +
                    '  <i class="fa-solid fa-check-double"></i> Xác nhận đã chuyển tiền' +
                    '</button>' +
                    pollingStripHtml;
            }

            const itemsSummaryHtml = (order.items || []).map(function (it) {
                return (
                    '<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px dashed var(--border-color);font-size:13px;">' +
                    '  <span>' + UI.escapeHtml(it.productName) + ' <strong>x' + it.qty + '</strong></span>' +
                    '  <strong>' + UI.formatVND(it.unitPrice * it.qty) + '</strong>' +
                    '</div>'
                );
            }).join('');

            root.innerHTML =
                '<div class="qr-payment-layout">' +
                '  <!-- CỘT TRÁI: MÃ QR -->' +
                '  <div class="page-card qr-code-card">' +
                '    <div class="qr-bank-badge">' +
                '      <span class="qr-bank-pill">' + UI.escapeHtml(bank.bankCode) + '</span>' +
                '      <span>VietQR &bull; Napas 24/7</span>' +
                '    </div>' +
                '    <h2 style="font-size:18px;font-weight:800;margin-bottom:6px;">Quét Mã QR Để Thanh Toán</h2>' +
                '    <p style="font-size:13px;color:var(--text-secondary);margin-bottom:16px;">Mở App Ngân hàng (ACB ONE, VCB, MB, MoMo...) quét mã — số tiền &amp; nội dung được nhập sẵn tự động.</p>' +
                '    <div class="qr-svg-frame" id="qr-svg-frame">' +
                       qrSvg +
                '    </div>' +
                '    <div class="qr-scan-amount-pill">' +
                '      Số tiền: <strong>' + UI.formatVND(order.totalAmount) + '</strong>' +
                '    </div>' +
                '    <div style="font-size:12.5px;color:var(--text-muted);margin-top:8px;">Nội dung chuyển khoản: <strong style="color:var(--text-primary);">' + UI.escapeHtml(order.id) + '</strong></div>' +
                '  </div>' +

                '  <!-- CỘT PHẢI: THÔNG TIN CHUYỂN KHOẢN & XÁC NHẬN -->' +
                '  <div class="qr-info-stack">' +
                '    <div class="page-card">' +
                '      <div class="cart-card-title">' +
                '        <span><i class="fa-solid fa-building-columns" style="color:var(--primary);"></i> Thông Tin Chuyển Khoản</span>' +
                '        <span style="font-size:13px;color:var(--text-muted);text-transform:none;">Mã đơn: #' + UI.escapeHtml(order.id) + '</span>' +
                '      </div>' +

                '      <div class="qr-bank-info-list">' +
                '        <div class="qr-info-row">' +
                '          <span class="qr-info-label">Ngân hàng</span>' +
                '          <span class="qr-info-value"><strong>' + UI.escapeHtml(bank.bankName) + '</strong></span>' +
                '        </div>' +
                '        <div class="qr-info-row">' +
                '          <span class="qr-info-label">Số tài khoản</span>' +
                '          <span class="qr-info-value">' +
                '            <code class="qr-code-text">' + UI.escapeHtml(bank.accountNumber) + '</code>' +
                '            <button type="button" class="qr-copy-btn" data-copy-text="' + UI.escapeHtml(bank.accountNumber) + '"><i class="fa-regular fa-copy"></i> Sao chép</button>' +
                '          </span>' +
                '        </div>' +
                '        <div class="qr-info-row">' +
                '          <span class="qr-info-label">Chủ tài khoản</span>' +
                '          <span class="qr-info-value"><strong>' + UI.escapeHtml(bank.accountName) + '</strong></span>' +
                '        </div>' +
                '        <div class="qr-info-row">' +
                '          <span class="qr-info-label">Số tiền</span>' +
                '          <span class="qr-info-value">' +
                '            <strong style="color:var(--accent);font-size:18px;">' + UI.formatVND(order.totalAmount) + '</strong>' +
                '            <button type="button" class="qr-copy-btn" data-copy-text="' + Math.round(order.totalAmount) + '"><i class="fa-regular fa-copy"></i> Sao chép</button>' +
                '          </span>' +
                '        </div>' +
                '        <div class="qr-info-row">' +
                '          <span class="qr-info-label">Nội dung chuyển khoản</span>' +
                '          <span class="qr-info-value">' +
                '            <code class="qr-code-text">' + UI.escapeHtml(order.id) + '</code>' +
                '            <button type="button" class="qr-copy-btn" data-copy-text="' + UI.escapeHtml(order.id) + '"><i class="fa-regular fa-copy"></i> Sao chép</button>' +
                '          </span>' +
                '        </div>' +
                '      </div>' +

                '      <div style="margin-top:18px;">' +
                         statusAreaHtml +
                '      </div>' +
                '    </div>' +

                '    <div class="page-card">' +
                '      <div class="cart-card-title"><span><i class="fa-solid fa-receipt" style="color:var(--primary);"></i> Tóm Tắt Đơn Hàng #' + UI.escapeHtml(order.id) + '</span></div>' +
                '      <div style="font-size:13px;color:var(--text-secondary);margin-bottom:10px;">' +
                '        <div><strong>Người nhận:</strong> ' + UI.escapeHtml(order.customerName) + ' &bull; ' + UI.escapeHtml(order.customerPhone) + '</div>' +
                '        <div><strong>Địa chỉ:</strong> ' + UI.escapeHtml(order.shippingAddress) + '</div>' +
                '      </div>' +
                       itemsSummaryHtml +
                '      <div style="display:flex;justify-content:space-between;padding-top:10px;font-size:15px;font-weight:800;">' +
                '        <span>Tổng thanh toán</span>' +
                '        <span style="color:var(--accent);">' + UI.formatVND(order.totalAmount) + '</span>' +
                '      </div>' +
                '      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">' +
                '        <a href="dang-nhap.html" class="btn btn-primary" style="padding:9px 16px;font-size:13.5px;"><i class="fa-solid fa-user-check"></i> Xem đơn hàng trong tài khoản</a>' +
                '        <a href="san-pham.html" class="btn btn-outline" style="padding:9px 16px;font-size:13.5px;"><i class="fa-solid fa-arrow-left"></i> Tiếp tục mua sắm</a>' +
                '      </div>' +
                '    </div>' +
                '  </div>' +
                '</div>';

            root.querySelectorAll('[data-copy-text]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    copyTextToClipboard(btn.getAttribute('data-copy-text'), UI);
                });
            });

            const checkBtn = document.getElementById('btn-check-qr-status');
            if (checkBtn) {
                checkBtn.addEventListener('click', function () {
                    checkOrderStatusTick(true);
                });
            }

            const confirmBtn = document.getElementById('btn-confirm-transfer');
            if (confirmBtn) {
                confirmBtn.addEventListener('click', async function () {
                    confirmBtn.disabled = true;
                    const res = await TechZoneStore.markOrderTransferSubmitted(order.id, orderToken);
                    if (!res || !res.ok) {
                        confirmBtn.disabled = false;
                        UI.showToast((res && res.error) || 'Không thể xác nhận chuyển tiền.', 'error');
                        return;
                    }
                    UI.showToast('Đã ghi nhận! Vui lòng chờ 30s-3 phút để nhân viên kiểm tra.', 'info');
                    await renderPage(res.order || null);
                });
            }

            ensurePollingActive(order);
        }

        window.addEventListener('beforeunload', stopPolling);
        await renderPage();
        UI.onSync(function () { renderPage(); });
    });

    // Expose helpers cleanly for automated verification
    window.TechZoneVietQR = {
        buildVietQRPayload: buildVietQRPayload,
        renderQRCodeSVG: renderQRCodeSVG
    };
})();
