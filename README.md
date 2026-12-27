# T-ZONE — Hệ Thống Website Thương Mại Điện Tử Bán Máy Tính (PHP 8.3 & MySQL)

Dự án website bán lẻ máy tính, linh kiện PC và phụ kiện công nghệ **T-ZONE** được xây dựng theo **kiến trúc ba tầng (Three-Tier Architecture)** chuẩn RESTful API trên nền tảng **XAMPP (Apache + PHP 8.3/PDO + MySQL)**:

1. **Tầng Giao diện người dùng (Frontend — HTML5 / CSS3 / Vanilla JavaScript ES6+):**
   - Gồm **9 trang Web** tại `index.html` và thư mục `html/` (Trang chủ, Danh mục & lọc phân trang server-side, Chi tiết sản phẩm & chọn cấu hình, Giỏ hàng & áp voucher, Thanh toán VietQR tự động kiểm tra trạng thái, Đăng nhập/Tài khoản, Giới thiệu, Liên hệ, Bảng điều khiển Quản trị 6 phân mục).
   - Lớp cầu nối [`js/api-bridge.js`](js/api-bridge.js) sử dụng `fetch()` + `async/await` bất đồng bộ, tự động đính kèm `X-CSRF-Token`, đồng bộ trạng thái đa tab qua `BroadcastChannel('techzone_sync_v1')`, và tự động chuyển sang chế độ dự phòng ngoại tuyến (`localStorage` qua `js/store.js`) khi mở qua `file://` hoặc mất kết nối máy chủ.
   - Mô-đun [`js/qr-payment.js`](js/qr-payment.js) tự sinh chuỗi TLV chuẩn **NAPAS247 / EMVCo** kèm mã kiểm tra **CRC-16/CCITT-FALSE** và kết xuất trực tiếp mã QR định dạng `<svg>` sắc nét tại trình duyệt mà không phụ thuộc dịch vụ bên thứ ba.

2. **Tầng Xử lý nghiệp vụ & Bảo mật (Backend — PHP 8.3 + PDO):**
   - Gồm **18 tệp PHP** (`12` REST API endpoints, `3` tệp cấu hình, `3` tệp helper) phục vụ đồng bộ cả phân hệ Khách hàng (Storefront) và Quản trị (Admin Dashboard).
   - Giao dịch **ACID** và khóa dòng bi quan **`SELECT ... FOR UPDATE`** khi đặt hàng (trả HTTP `409 Conflict` nếu thiếu tồn kho) và tự động hoàn kho khi hủy đơn.
   - **Phòng thủ bảo mật 6 lớp theo khuyến nghị OWASP Top 10:**
     - Băm mật khẩu **Salted SHA-256 lặp 1.000 vòng** (muối CSPRNG 16 byte) và đối chiếu thời gian hằng (`hash_equals`).
     - Cookie phiên gắn cờ **`HttpOnly`** + **`SameSite=Lax`** và xác thực **`X-CSRF-Token`** trên mọi thao tác ghi (`POST`/`PUT`/`PATCH`/`DELETE`).
     - **Rate Limiting chống brute-force** qua bảng `auth_attempts` (khóa tạm 15 phút sau 5 lần sai liên tiếp, trả HTTP `429`).
     - Chống **IDOR** đơn hàng bằng mã ngẫu nhiên `orders.access_token` và `100%` **PDO Prepared Statements** (`ATTR_EMULATE_PREPARES => false`) kết hợp thoát ký tự HTML chống XSS.
     - Kiểm duyệt chữ ký nhị phân ảnh tải lên (`getimagesizefromstring`, giới hạn ≤ 3 MB, chỉ nhận PNG/JPG/WEBP/GIF) và chặn thực thi script trong `assets/uploads/.htaccess`.
     - Tách cấu hình nhạy cảm vào `.env` ([`.env.example`](.env.example)) và chặn truy cập tệp nội bộ bằng [`.htaccess`](.htaccess), [`api/.htaccess`](api/.htaccess).

3. **Tầng Cơ sở dữ liệu (MySQL / MariaDB InnoDB — `tzone_db`):**
   - Thiết kế chuẩn hóa **3NF** gồm **17 bảng** (`utf8mb4_unicode_ci`), khóa ngoại toàn vẹn tham chiếu.
   - Khởi tạo sẵn **65 SKU** sản phẩm (`1.006` sản phẩm tồn kho qua `4` danh mục chính, `20` danh mục con, `14` thẻ linh kiện, `22` thương hiệu; gồm `49` ảnh vector SVG và `32` ảnh thực tế JPG).

---

## 1. Cấu Trúc Thư Mục Dự Án

```text
webbanmaytinh/
├── .env                                   # Biến môi trường cục bộ (không đẩy lên Git)
├── .env.example                           # Mẫu biến môi trường (MySQL & Rate Limiting)
├── .gitignore                             # Danh sách tệp bỏ qua khi quản lý mã nguồn
├── .htaccess                              # Chặn truy cập .env, *.sql, database/ + Security Headers
├── README.md                              # Tài liệu hướng dẫn & tổng quan dự án
├── index.html                             # Trang chủ cửa hàng (Storefront)
├── html/                                  # 8 trang chức năng còn lại
│   ├── san-pham.html                      # Danh mục, tìm kiếm, lọc & phân trang server-side
│   ├── chi-tiet.html                      # Chi tiết sản phẩm, tùy chọn cấu hình & đánh giá
│   ├── gio-hang.html                      # Giỏ hàng, áp mã giảm giá & đặt hàng
│   ├── thanh-toan-qr.html                 # Thanh toán VietQR EMVCo SVG & polling 6 giây
│   ├── dang-nhap.html                     # Đăng nhập, đăng ký, hồ sơ & lịch sử đơn hàng
│   ├── gioi-thieu.html                    # Giới thiệu cửa hàng & chính sách
│   ├── lien-he.html                       # Biểu mẫu liên hệ tư vấn / bảo hành
│   └── admin.html                         # Bảng điều khiển Quản trị
├── css/                                   # 5 tệp CSS (responsive 1280px & 390px)
│   ├── style-index.css                    # Kiểu chung & trang chủ
│   ├── san-pham.css                       # Trang danh mục & bộ lọc
│   ├── chi-tiet.css                       # Trang chi tiết sản phẩm
│   ├── pages.css                          # Giỏ hàng, VietQR, đăng nhập, giới thiệu, liên hệ
│   └── admin.css                          # Giao diện bảng điều khiển quản trị
├── js/                                    # 9 tệp JavaScript ES6+
│   ├── data.js                            # Dữ liệu chuẩn hóa 65 SKU, danh mục, voucher & tài khoản mẫu
│   ├── store.js                           # Lớp lưu trữ cục bộ (localStorage fallback khi offline)
│   ├── api-bridge.js                      # Cầu nối REST API bất đồng bộ (fetch + CSRF + BroadcastChannel)
│   ├── script.js                          # Controller cửa hàng, lọc phân trang server-side & chi tiết SP
│   ├── cart.js                            # Giỏ hàng, xác thực voucher & đặt hàng
│   ├── qr-payment.js                      # Sinh mã VietQR EMVCo (CRC-16 + SVG) & polling 6 giây/lần
│   ├── auth.js                            # Đăng nhập, đăng ký, đổi MK, quên MK & lịch sử đơn hàng
│   ├── pages.js                           # Trang giới thiệu & biểu mẫu liên hệ
│   └── admin.js                           # Quản trị doanh thu, SP & kho, đơn hàng, TK, đánh giá & cài đặt
├── api/                                   # Backend PHP 8.3 + PDO (18 tệp PHP + .htaccess)
│   ├── .htaccess                          # Chặn truy cập HTTP trực tiếp vào config/, helpers/, logs/
│   ├── config/
│   │   ├── env.php                        # Nạp biến môi trường từ .env
│   │   ├── config.php                     # Cấu hình kết nối MySQL, bảo mật & thư mục upload
│   │   └── database.php                   # Khởi tạo PDO MySQL & kiểm tra schema bảo mật
│   ├── helpers/
│   │   ├── response.php                   # CORS nội bộ, JSON helper, Session HttpOnly & Cart Token
│   │   ├── security.php                   # Salted-SHA256-1000x, CSRF, Rate Limit, IDOR guard & duyệt ảnh
│   │   └── product_mapper.php             # Truy vấn/lọc/phân trang SP, giỏ hàng, đơn, voucher & thống kê
│   ├── bootstrap.php                      # Nạp dữ liệu khởi tạo phiên + cấp CSRF Token
│   ├── health.php                         # Kiểm tra kết nối PHP + MySQL & số lượng bản ghi
│   ├── auth.php                           # Đăng nhập / Đăng ký / Đổi MK / Quên MK (Rate-Limit)
│   ├── products.php                       # Lọc + phân trang server-side & CRUD sản phẩm / tồn kho
│   ├── cart.php                           # Quản lý giỏ hàng server-side (khách vãng lai & thành viên)
│   ├── vouchers.php                       # Kiểm tra và trả danh sách mã giảm giá
│   ├── orders.php                         # Đặt hàng (FOR UPDATE), access_token, duyệt VietQR & hoàn kho
│   ├── reviews.php                        # Đánh giá xác thực khách đã mua hàng
│   ├── contacts.php                       # Tiếp nhận & xử lý phiếu liên hệ hỗ trợ
│   ├── users.php                          # Quản lý thành viên, khóa/mở khóa & cấp mật khẩu tạm
│   ├── settings.php                       # Cấu hình cửa hàng, banner & ngân hàng thụ hưởng VietQR
│   └── analytics.php                      # Thống kê doanh thu, lợi nhuận 12 tháng & SP bán chạy
├── assets/                                # Tài nguyên hình ảnh (81 ảnh SP + 3 banner + logo)
│   ├── logo.png                           # Logo thương hiệu T-ZONE
│   ├── image/
│   │   ├── banners/                       # 3 ảnh banner JPG
│   │   ├── laptop/                        # Ảnh sản phẩm laptop (SVG + JPG)
│   │   ├── pc/                            # Ảnh bộ PC lắp ráp (JPG)
│   │   └── linh-kien/                     # Ảnh linh kiện PC & phụ kiện (SVG + JPG)
│   └── uploads/
│       └── .htaccess                      # Chặn thực thi script đối với ảnh tải lên
├── database/
│   └── mysql_tzone.sql                    # Kịch bản khởi tạo MySQL `tzone_db` (17 bảng 3NF + 65 SKU)
└── tai lieu + poster/                     # Hồ sơ báo cáo, slide thuyết trình & poster A1
    ├── Bao_cao_Do_an_CSN_27-12.docx       # Báo cáo đồ án (bản Word)
    ├── Bao_cao_Do_an_CSN_27-12(2).pdf     # Báo cáo đồ án (bản PDF)
    ├── Thuyet_trinh_Do_an_CSN.pptx        # Slide thuyết trình bảo vệ (14 trang)
    ├── poster_tzone.pdf                   # Poster học thuật khổ A1 (PDF vector)
    └── poster_tzone.png                   # Poster học thuật khổ A1 (PNG xem trước)
```

---

## 2. Hướng Dẫn Cài Đặt & Vận Hành Trên Windows (XAMPP)

1. Cài đặt **XAMPP** (Apache 2.4 + PHP 8.3 + MySQL/MariaDB).
2. Đặt thư mục dự án vào `htdocs\webbanmaytinh\` (hoặc tạo liên kết thư mục bằng lệnh `mklink /J "C:\xampp\htdocs\webbanmaytinh" "D:\đồ án csn\webbanmaytinh"`).
3. Sao chép `.env.example` thành `.env` (nếu chưa có) và kiểm tra thông số kết nối `TZONE_DB_*`.
4. Mở **XAMPP Control Panel**, nhấn **Start** cho **Apache** và **MySQL**.
5. Mở **phpMyAdmin** (`http://localhost/phpmyadmin`) hoặc `mysql.exe` để nhập tệp [`database/mysql_tzone.sql`](database/mysql_tzone.sql) (tự tạo CSDL `tzone_db`, 17 bảng và 65 sản phẩm mẫu).
6. Mở trình duyệt truy cập:
   - **Giao diện Khách hàng:** `http://localhost/webbanmaytinh/index.html`
   - **Giao diện Quản trị:** `http://localhost/webbanmaytinh/html/admin.html`
   - **Kiểm tra trạng thái API:** `http://localhost/webbanmaytinh/api/health.php`

---

## 3. Tài Khoản & Mã Giảm Giá Khởi Tạo Mặc Định

- **Quản trị viên (Admin):** `admin@t-zone.vn` / `Admin@123`
- **Khách hàng mẫu:** `khachhang@t-zone.vn` / `User@123`

| Mã Voucher | Giá trị ưu đãi | Điều kiện áp dụng |
|---|---|---|
| `T-ZONE500` | Giảm 500.000₫ | Đơn hàng từ 15.000.000₫ trở lên |
| `GAMING10` | Giảm 10% (tối đa 2.000.000₫) | Đơn hàng từ 10.000.000₫ trở lên |
| `SINHVIEN500` | Giảm 500.000₫ | Ưu đãi sinh viên cho đơn hàng từ 10.000.000₫ trở lên |
| `FREESHIP` | Miễn phí vận chuyển (50.000₫) | Đơn hàng dưới 5.000.000₫ (đơn từ 5.000.000₫ được miễn phí ship mặc định) |
