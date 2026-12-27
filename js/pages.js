/* ==========================================================================
   T-ZONE - PAGE CONTROLLERS CHO TRANG GIỚI THIỆU & TRANG LIÊN HỆ
   ========================================================================== */

(function () {
    'use strict';

    function initAboutPage() {
        const wrapper = document.getElementById('about-page-wrapper');
        if (!wrapper || !window.TechZoneStore || !window.TechZoneUI) return;

        const UI = window.TechZoneUI;

        // 1. Render Related Articles (ARTICLES_DATA) + Article Reader Modal
        const articlesContainer = document.getElementById('about-articles-list');
        const articleModal = document.getElementById('article-modal');
        const articleModalTitle = document.getElementById('article-modal-title');
        const articleModalBody = document.getElementById('article-modal-body');
        const articleModalClose = document.getElementById('article-modal-close');

        if (articlesContainer && typeof ARTICLES_DATA !== 'undefined') {
            articlesContainer.innerHTML = ARTICLES_DATA.map(function (art) {
                return (
                    '<article class="article-item-card" data-article-id="' + UI.escapeHtml(art.id) + '">' +
                    '  <div class="article-item-thumb">' +
                    '    <img src="' + UI.escapeHtml(UI.getAssetUrl(art.image)) + '" alt="' + UI.escapeHtml(art.title) + '">' +
                    '  </div>' +
                    '  <div>' +
                    '    <span class="article-item-tag">' + UI.escapeHtml(art.tag) + '</span>' +
                    '    <h3 class="article-item-title">' + UI.escapeHtml(art.title) + '</h3>' +
                    '    <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:4px;">' + UI.escapeHtml(art.excerpt) + '</p>' +
                    '    <div class="article-item-meta"><i class="fa-regular fa-calendar"></i> ' + UI.escapeHtml(art.date) + ' &bull; ' + UI.escapeHtml(art.readTime) + '</div>' +
                    '  </div>' +
                    '</article>'
                );
            }).join('');

            articlesContainer.querySelectorAll('[data-article-id]').forEach(function (card) {
                card.addEventListener('click', function () {
                    const artId = card.getAttribute('data-article-id');
                    const art = ARTICLES_DATA.find(function (a) { return a.id === artId; });
                    if (!art || !articleModal) return;

                    if (articleModalTitle) articleModalTitle.textContent = art.title;
                    if (articleModalBody) {
                        articleModalBody.innerHTML =
                            '<div style="margin-bottom:14px;font-size:13px;color:var(--text-muted);">' +
                            '  <span class="article-item-tag">' + UI.escapeHtml(art.tag) + '</span> &bull; ' +
                               UI.escapeHtml(art.date) + ' &bull; ' + UI.escapeHtml(art.readTime) +
                            '</div>' +
                            '<img src="' + UI.escapeHtml(UI.getAssetUrl(art.image)) + '" alt="' + UI.escapeHtml(art.title) + '" style="width:100%;max-height:280px;object-fit:cover;border-radius:12px;margin-bottom:18px;">' +
                            '<div class="desc-content-box" style="line-height:1.75;color:var(--text-secondary);">' + art.content + '</div>';
                    }
                    articleModal.classList.add('open');
                });
            });
        }

        if (articleModal && articleModalClose) {
            articleModalClose.addEventListener('click', function () {
                articleModal.classList.remove('open');
            });
            articleModal.addEventListener('click', function (e) {
                if (e.target === articleModal) articleModal.classList.remove('open');
            });
        }

        // 2. Render Real Customer Experience Reviews
        async function renderAboutReviews() {
            const reviewsContainer = document.getElementById('about-reviews-container');
            const statsPill = document.getElementById('about-review-stats-pill');
            const formBox = document.getElementById('about-store-review-form-box');
            if (!reviewsContainer) return;

            const allReviews = TechZoneStore.getAllReviews();
            if (statsPill) {
                if (allReviews.length === 0) {
                    statsPill.innerHTML = '<span class="status-badge status-pending">0 đánh giá thật</span>';
                } else {
                    const avg = allReviews.reduce(function (s, r) { return s + (Number(r.rating) || 5); }, 0) / allReviews.length;
                    statsPill.innerHTML =
                        '<span class="status-badge status-completed"><i class="fa-solid fa-star"></i> ' +
                        avg.toFixed(1) + '/5.0 (' + allReviews.length + ' đánh giá xác thực)</span>';
                }
            }

            if (formBox) {
                const siteName = TechZoneStore.getSiteSettings ? TechZoneStore.getSiteSettings().siteName : 'T-ZONE';
                const user = TechZoneStore.getCurrentUser();
                if (!user) {
                    formBox.innerHTML =
                        '<div class="tz-alert tz-alert-info" style="justify-content:space-between;align-items:center;flex-wrap:wrap;">' +
                        '  <div><i class="fa-solid fa-shield-halved"></i> <strong>Đánh giá thật 100%:</strong> Mọi khách hàng đều xem được toàn bộ đánh giá ở trên. Đăng nhập tài khoản đã mua hàng để chia sẻ thêm trải nghiệm của bạn tại ' + UI.escapeHtml(siteName) + '.</div>' +
                        '  <a href="dang-nhap.html?redirect=' + encodeURIComponent('gioi-thieu.html#customer-reviews') + '" class="btn btn-primary" style="padding:8px 16px;font-size:13px;">Đăng nhập ngay</a>' +
                        '</div>';
                } else {
                    const check = await TechZoneStore.canUserReviewStore(user.id);
                    if (!check || !check.eligible) {
                        const reasonText = check && check.reason === 'admin-cannot-review'
                            ? 'Tài khoản Quản trị viên xem được toàn bộ đánh giá ở trên nhưng không tự gửi đánh giá khách hàng để đảm bảo tính khách quan.'
                            : 'Bạn có thể xem toàn bộ đánh giá của người mua ở trên. Hãy đặt mua một sản phẩm bất kỳ tại ' + siteName + ' để mở khóa quyền viết đánh giá trải nghiệm!';
                        formBox.innerHTML =
                            '<div class="tz-alert tz-alert-info"><i class="fa-solid fa-circle-info"></i> <span>' + UI.escapeHtml(reasonText) + '</span></div>';
                    } else {
                        const existing = check.existingReview;
                        let selectedStars = existing ? existing.rating : 5;
                        formBox.innerHTML =
                            '<form id="about-store-review-form" style="background:#f8fafc;border:1px solid var(--border-color);border-radius:12px;padding:18px;">' +
                            '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">' +
                            '    <strong>' + (existing ? 'Cập nhật đánh giá trải nghiệm cửa hàng của bạn' : 'Chia sẻ trải nghiệm mua sắm của bạn tại T-ZONE') + '</strong>' +
                            '    <span class="review-verified-badge"><i class="fa-solid fa-circle-check"></i> Khách hàng đơn #' + UI.escapeHtml(check.orderId) + '</span>' +
                            '  </div>' +
                            '  <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap;font-size:13.5px;">' +
                            '    <span>Đánh giá:</span>' +
                            '    <div id="about-star-picker" style="display:inline-flex;gap:6px;">' +
                                   [1, 2, 3, 4, 5].map(function (n) {
                                       return '<button type="button" class="btn-sm' + (n <= selectedStars ? ' warning' : '') + '" data-about-star="' + n + '"><i class="fa-solid fa-star"></i></button>';
                                   }).join('') +
                            '    </div>' +
                            '    <strong id="about-star-text">' + selectedStars + ' / 5 sao</strong>' +
                            '  </div>' +
                            '  <textarea id="about-review-comment" class="tz-textarea" rows="3" placeholder="Cảm nhận của bạn về tư vấn, giao hàng, chất lượng máy và bảo hành tại T-ZONE..." required minlength="8">' + UI.escapeHtml(existing ? existing.comment : '') + '</textarea>' +
                            '  <div style="display:flex;justify-content:flex-end;margin-top:10px;">' +
                            '    <button type="submit" class="btn btn-primary" style="padding:9px 18px;font-size:13.5px;"><i class="fa-solid fa-paper-plane"></i> ' + (existing ? 'Cập nhật đánh giá' : 'Gửi đánh giá thật') + '</button>' +
                            '  </div>' +
                            '</form>';

                        const starBtns = formBox.querySelectorAll('[data-about-star]');
                        const starText = document.getElementById('about-star-text');
                        starBtns.forEach(function (btn) {
                            btn.addEventListener('click', function () {
                                selectedStars = parseInt(btn.getAttribute('data-about-star'), 10);
                                starBtns.forEach(function (b) {
                                    const s = parseInt(b.getAttribute('data-about-star'), 10);
                                    b.classList.toggle('warning', s <= selectedStars);
                                });
                                if (starText) starText.textContent = selectedStars + ' / 5 sao';
                            });
                        });

                        const storeForm = document.getElementById('about-store-review-form');
                        if (storeForm) {
                            storeForm.addEventListener('submit', async function (ev) {
                                ev.preventDefault();
                                const txt = document.getElementById('about-review-comment');
                                const res = await TechZoneStore.submitStoreReview(selectedStars, txt ? txt.value : '');
                                if (res && res.ok) {
                                    UI.showToast(res.updated ? 'Đã cập nhật đánh giá trải nghiệm!' : 'Cảm ơn đánh giá chân thực của bạn!', 'success');
                                    renderAboutReviews();
                                } else {
                                    UI.showToast((res && res.error) || 'Không thể gửi đánh giá.', 'error');
                                }
                            });
                        }
                    }
                }
            }

            if (allReviews.length === 0) {
                reviewsContainer.innerHTML =
                    '<div class="empty-reviews-card">' +
                    '  <div class="empty-reviews-icon"><i class="fa-regular fa-star"></i></div>' +
                    '  <div>' +
                    '    <h4>Chưa có đánh giá nào được gửi từ khách hàng</h4>' +
                    '    <p>T-ZONE cam kết không sử dụng đánh giá giả mạo. Chỉ khách hàng thực sự đã mua hàng mới có thể để lại đánh giá sản phẩm và trải nghiệm dịch vụ.</p>' +
                    '  </div>' +
                    '  <a href="san-pham.html" class="btn btn-primary" style="padding:10px 18px;font-size:13.5px;">Mua sắm ngay</a>' +
                    '</div>';
                return;
            }

            reviewsContainer.innerHTML = allReviews.map(function (r) {
                const initial = (r.userName || 'K').trim().charAt(0).toUpperCase();
                const tagHtml = r.productId
                    ? '<a href="chi-tiet.html?id=' + encodeURIComponent(r.productId) + '#reviews-section" style="color:var(--primary);text-decoration:none;"><i class="fa-solid fa-tag"></i> ' + UI.escapeHtml(r.productName || 'T-ZONE') + '</a>'
                    : '<span><i class="fa-solid fa-store"></i> ' + UI.escapeHtml(r.productName || 'T-ZONE') + '</span>';
                return (
                    '<div class="testimonial-card">' +
                    '  <div class="testimonial-user">' +
                    '    <div class="testimonial-avatar-badge">' + UI.escapeHtml(initial) + '</div>' +
                    '    <div class="testimonial-user-info">' +
                    '      <h4>' + UI.escapeHtml(r.userName) + '</h4>' +
                    '      <p><span class="review-verified-badge"><i class="fa-solid fa-circle-check"></i> Đã mua #' + UI.escapeHtml(r.orderId || 'TZ') + '</span> &bull; ' + UI.escapeHtml(UI.formatDateVN(r.createdAt)) + '</p>' +
                    '    </div>' +
                    '  </div>' +
                    '  <div class="stars" style="color:#eab308;font-size:13px;">' + UI.renderStarsHtml(r.rating, 1) + '</div>' +
                    '  <p class="content">"' + UI.escapeHtml(r.comment) + '"</p>' +
                    '  <div style="font-size:12px;color:var(--primary);font-weight:700;margin-top:auto;">' +
                         tagHtml +
                    '  </div>' +
                    '</div>'
                );
            }).join('');
        }

        renderAboutReviews();
        if (typeof UI.onSync === 'function') {
            UI.onSync(renderAboutReviews);
        }
    }

    function initContactPage() {
        const wrapper = document.getElementById('contact-page-wrapper');
        if (!wrapper || !window.TechZoneStore || !window.TechZoneUI) return;

        const UI = window.TechZoneUI;
        const form = document.getElementById('contact-request-form');
        const feedbackEl = document.getElementById('contact-form-feedback');
        const nameEl = document.getElementById('contact-name');
        const emailEl = document.getElementById('contact-email');
        const phoneEl = document.getElementById('contact-phone');
        const topicEl = document.getElementById('contact-topic');
        const messageEl = document.getElementById('contact-message');

        // Prefill from logged-in user or URL query (?email= / ?topic=)
        const currentUser = TechZoneStore.getCurrentUser();
        if (currentUser) {
            if (nameEl && !nameEl.value) nameEl.value = currentUser.fullName || '';
            if (emailEl && !emailEl.value) emailEl.value = currentUser.email || '';
            if (phoneEl && !phoneEl.value) phoneEl.value = currentUser.phone || '';
        }

        const params = new URLSearchParams(window.location.search);
        if (params.get('email') && emailEl) {
            emailEl.value = params.get('email');
        }
        if (params.get('topic') && topicEl) {
            topicEl.value = params.get('topic');
        }

        if (form) {
            form.addEventListener('submit', async function (e) {
                e.preventDefault();
                const topicOption = topicEl && topicEl.options[topicEl.selectedIndex];
                const res = await TechZoneStore.submitContact({
                    name: nameEl ? nameEl.value : '',
                    email: emailEl ? emailEl.value : '',
                    phone: phoneEl ? phoneEl.value : '',
                    topic: topicEl ? topicEl.value : '',
                    topicLabel: topicOption ? topicOption.textContent : '',
                    message: messageEl ? messageEl.value : ''
                });

                if (!res || !res.ok) {
                    if (feedbackEl) {
                        feedbackEl.innerHTML = '<div class="tz-alert tz-alert-error"><i class="fa-solid fa-circle-exclamation"></i><span>' + UI.escapeHtml((res && res.error) || 'Không thể gửi yêu cầu.') + '</span></div>';
                    }
                    UI.showToast((res && res.error) || 'Không thể gửi yêu cầu.', 'error');
                    return;
                }

                const siteName = TechZoneStore.getSiteSettings ? TechZoneStore.getSiteSettings().siteName : 'T-ZONE';
                if (feedbackEl) {
                    feedbackEl.innerHTML =
                        '<div class="tz-alert tz-alert-success">' +
                        '  <i class="fa-solid fa-circle-check"></i>' +
                        '  <div><strong>Gửi yêu cầu thành công! Mã phiếu hỗ trợ: #' + UI.escapeHtml(res.ticket.id) + '</strong><br>' +
                        '  Bộ phận CSKH ' + UI.escapeHtml(siteName) + ' đã tiếp nhận yêu cầu và sẽ phản hồi qua email <strong>' + UI.escapeHtml(res.ticket.email) + '</strong> hoặc SĐT trong vòng 15 phút.</div>' +
                        '</div>';
                }
                UI.showToast('Đã gửi yêu cầu liên hệ #' + res.ticket.id + '!', 'success');
                form.reset();
                if (currentUser) {
                    if (nameEl) nameEl.value = currentUser.fullName || '';
                    if (emailEl) emailEl.value = currentUser.email || '';
                    if (phoneEl) phoneEl.value = currentUser.phone || '';
                }
            });
        }

        // Map Branch Switcher
        const defaultBranchAddr = (window.TechZoneStore && TechZoneStore.DEFAULT_SITE_SETTINGS && TechZoneStore.DEFAULT_SITE_SETTINGS.address)
            || 'P5 Nguyễn Thiện Thành, Phường 5, TP. Trà Vinh';
        const getDynamicMapSrc = function () {
            const curAddr = (window.TechZoneStore && TechZoneStore.getSiteSettings ? TechZoneStore.getSiteSettings().address : '') || defaultBranchAddr;
            return curAddr === defaultBranchAddr
                ? 'https://maps.google.com/maps?q=Nguyen%20Thien%20Thanh%20Tra%20Vinh&t=&z=15&ie=UTF8&iwloc=&output=embed'
                : 'https://maps.google.com/maps?q=' + encodeURIComponent(curAddr) + '&t=&z=15&ie=UTF8&iwloc=&output=embed';
        };
        const branches = {
            travinh: {
                name: 'T-ZONE - Showroom Trà Vinh',
                address: defaultBranchAddr,
                iframeSrc: getDynamicMapSrc(),
                extUrl: 'https://www.google.com/maps/search/?api=1&query=Nguyen+Thien+Thanh+Phuong+5+Tra+Vinh'
            }
        };

        const mapIframe = document.getElementById('store-map-iframe');

        wrapper.querySelectorAll('[data-branch]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const key = btn.getAttribute('data-branch');
                const info = branches[key];
                if (!info) return;

                wrapper.querySelectorAll('[data-branch]').forEach(function (b) {
                    b.classList.remove('active');
                });
                btn.classList.add('active');
                if (mapIframe) mapIframe.src = key === 'travinh' ? getDynamicMapSrc() : info.iframeSrc;
            });
        });

        // FAQ Accordion
        const faqList = document.getElementById('contact-faq-list');
        if (faqList && typeof FAQ_DATA !== 'undefined') {
            faqList.innerHTML = FAQ_DATA.map(function (faq, idx) {
                return (
                    '<div class="faq-item' + (idx === 0 ? ' open' : '') + '">' +
                    '  <button type="button" class="faq-question">' +
                    '    <span>' + UI.escapeHtml(faq.question) + '</span>' +
                    '    <i class="fa-solid fa-chevron-down"></i>' +
                    '  </button>' +
                    '  <div class="faq-answer">' + UI.escapeHtml(faq.answer) + '</div>' +
                    '</div>'
                );
            }).join('');

            faqList.querySelectorAll('.faq-question').forEach(function (qBtn) {
                qBtn.addEventListener('click', function () {
                    const parent = qBtn.closest('.faq-item');
                    if (parent) parent.classList.toggle('open');
                });
            });
        }
    }

    document.addEventListener('DOMContentLoaded', async function () {
        if (window.TechZoneApiReady) {
            try { await window.TechZoneApiReady; } catch (e) { /* ignore */ }
        }
        initAboutPage();
        initContactPage();
    });
})();
