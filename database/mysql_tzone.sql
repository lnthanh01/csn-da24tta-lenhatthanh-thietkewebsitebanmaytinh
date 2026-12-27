-- ============================================================================
-- T-ZONE E-COMMERCE - MYSQL DATABASE SCHEMA & SEED DATA (XAMPP / LARAGON)
-- ============================================================================
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `tzone_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `tzone_db`;

DROP TABLE IF EXISTS `auth_attempts`;
DROP TABLE IF EXISTS `cart_items`;
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `contacts`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `product_components`;
DROP TABLE IF EXISTS `product_specs`;
DROP TABLE IF EXISTS `product_gifts`;
DROP TABLE IF EXISTS `product_configs`;
DROP TABLE IF EXISTS `product_images`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `subcategories`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `vouchers`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `site_settings`;

CREATE TABLE `categories` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `label` VARCHAR(120) NOT NULL,
    `short_label` VARCHAR(80) NOT NULL,
    `icon` VARCHAR(60) NOT NULL DEFAULT 'fa-laptop',
    `description` VARCHAR(255) NOT NULL DEFAULT '',
    `sort_order` INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `subcategories` (
    `id` VARCHAR(60) NOT NULL PRIMARY KEY,
    `category_id` VARCHAR(50) NOT NULL,
    `label` VARCHAR(120) NOT NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    CONSTRAINT `fk_subcat_category` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `products` (
    `id` VARCHAR(20) NOT NULL PRIMARY KEY,
    `sku` VARCHAR(60) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `brand` VARCHAR(80) NOT NULL,
    `category_id` VARCHAR(50) NOT NULL,
    `subcategory_id` VARCHAR(60) NULL,
    `badge` VARCHAR(20) NOT NULL DEFAULT '',
    `flash_sale` TINYINT(1) NOT NULL DEFAULT 0,
    `price` BIGINT NOT NULL DEFAULT 0,
    `old_price` BIGINT NOT NULL DEFAULT 0,
    `cost_price` BIGINT NOT NULL DEFAULT 0,
    `stock` INT NOT NULL DEFAULT 0,
    `specs_summary` VARCHAR(500) NOT NULL DEFAULT '',
    `avatar_index` INT NOT NULL DEFAULT 0,
    `description` LONGTEXT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_products_cat` (`category_id`, `subcategory_id`),
    INDEX `idx_products_flash` (`flash_sale`),
    CONSTRAINT `fk_products_cat` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE CASCADE,
    CONSTRAINT `fk_products_subcat` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_images` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `product_id` VARCHAR(20) NOT NULL,
    `image_url` LONGTEXT NOT NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    INDEX `idx_pimg_prod` (`product_id`),
    CONSTRAINT `fk_pimg_prod` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_configs` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `product_id` VARCHAR(20) NOT NULL,
    `label` VARCHAR(255) NOT NULL,
    `extra_price` BIGINT NOT NULL DEFAULT 0,
    `sort_order` INT NOT NULL DEFAULT 0,
    INDEX `idx_pcfg_prod` (`product_id`),
    CONSTRAINT `fk_pcfg_prod` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_gifts` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `product_id` VARCHAR(20) NOT NULL,
    `gift_text` VARCHAR(500) NOT NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    INDEX `idx_pgift_prod` (`product_id`),
    CONSTRAINT `fk_pgift_prod` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_specs` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `product_id` VARCHAR(20) NOT NULL,
    `spec_key` VARCHAR(150) NOT NULL,
    `spec_value` VARCHAR(500) NOT NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    INDEX `idx_pspec_prod` (`product_id`),
    CONSTRAINT `fk_pspec_prod` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_components` (
    `product_id` VARCHAR(20) NOT NULL,
    `component_tag` VARCHAR(60) NOT NULL,
    PRIMARY KEY (`product_id`, `component_tag`),
    CONSTRAINT `fk_pcomp_prod` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `users` (
    `id` VARCHAR(40) NOT NULL PRIMARY KEY,
    `full_name` VARCHAR(150) NOT NULL,
    `email` VARCHAR(150) NOT NULL UNIQUE,
    `phone` VARCHAR(25) NOT NULL,
    `role` VARCHAR(20) NOT NULL DEFAULT 'user',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active',
    `hash_algorithm` VARCHAR(40) NOT NULL DEFAULT 'Salted-SHA256-1000x',
    `password_salt` VARCHAR(64) NOT NULL,
    `password_hash` VARCHAR(128) NOT NULL,
    `must_change_password` TINYINT(1) NOT NULL DEFAULT 0,
    `reset_requested_at` DATETIME NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `vouchers` (
    `code` VARCHAR(40) NOT NULL PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `type` VARCHAR(20) NOT NULL,
    `value` BIGINT NOT NULL DEFAULT 0,
    `min_order` BIGINT NOT NULL DEFAULT 0,
    `max_discount` BIGINT NOT NULL DEFAULT 0,
    `is_active` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cart_items` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `cart_token` VARCHAR(64) NOT NULL,
    `user_id` VARCHAR(40) NULL,
    `product_id` VARCHAR(20) NOT NULL,
    `config_label` VARCHAR(255) NOT NULL,
    `qty` INT NOT NULL DEFAULT 1,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY `uq_cart_token_prod_cfg` (`cart_token`, `product_id`, `config_label`(80)),
    INDEX `idx_cart_user` (`user_id`),
    CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_cart_prod` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `orders` (
    `id` VARCHAR(30) NOT NULL PRIMARY KEY,
    `user_id` VARCHAR(40) NULL,
    `access_token` VARCHAR(64) NULL,
    `customer_name` VARCHAR(150) NOT NULL,
    `customer_phone` VARCHAR(25) NOT NULL,
    `customer_email` VARCHAR(150) NOT NULL,
    `shipping_address` VARCHAR(500) NOT NULL,
    `note` VARCHAR(500) NOT NULL DEFAULT '',
    `payment_method` VARCHAR(30) NOT NULL DEFAULT 'COD',
    `payment_status` VARCHAR(30) NOT NULL DEFAULT 'unpaid',
    `payment_confirmed_at` DATETIME NULL,
    `payment_verified_at` DATETIME NULL,
    `payment_verified_by` VARCHAR(150) NULL,
    `voucher_code` VARCHAR(40) NOT NULL DEFAULT '',
    `discount_amount` BIGINT NOT NULL DEFAULT 0,
    `shipping_fee` BIGINT NOT NULL DEFAULT 0,
    `subtotal` BIGINT NOT NULL DEFAULT 0,
    `total_amount` BIGINT NOT NULL DEFAULT 0,
    `status` VARCHAR(30) NOT NULL DEFAULT 'pending',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_orders_user` (`user_id`),
    INDEX `idx_orders_status` (`status`),
    INDEX `idx_orders_created` (`created_at`),
    CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `order_items` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `order_id` VARCHAR(30) NOT NULL,
    `product_id` VARCHAR(20) NOT NULL,
    `sku` VARCHAR(60) NOT NULL,
    `product_name` VARCHAR(255) NOT NULL,
    `config_label` VARCHAR(255) NOT NULL,
    `unit_price` BIGINT NOT NULL DEFAULT 0,
    `cost_price` BIGINT NOT NULL DEFAULT 0,
    `qty` INT NOT NULL DEFAULT 1,
    `image` LONGTEXT NULL,
    INDEX `idx_oi_order` (`order_id`),
    INDEX `idx_oi_prod` (`product_id`),
    CONSTRAINT `fk_oi_order` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `reviews` (
    `id` VARCHAR(40) NOT NULL PRIMARY KEY,
    `type` VARCHAR(20) NOT NULL DEFAULT 'product',
    `product_id` VARCHAR(20) NULL,
    `product_name` VARCHAR(255) NOT NULL DEFAULT '',
    `user_id` VARCHAR(40) NOT NULL,
    `user_name` VARCHAR(150) NOT NULL,
    `user_email` VARCHAR(150) NOT NULL,
    `order_id` VARCHAR(30) NOT NULL,
    `verified_purchase` TINYINT(1) NOT NULL DEFAULT 1,
    `rating` TINYINT NOT NULL DEFAULT 5,
    `comment` TEXT NOT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NULL,
    INDEX `idx_rev_prod` (`product_id`),
    INDEX `idx_rev_user` (`user_id`),
    CONSTRAINT `fk_rev_prod` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_rev_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `contacts` (
    `id` VARCHAR(30) NOT NULL PRIMARY KEY,
    `name` VARCHAR(150) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `phone` VARCHAR(25) NOT NULL,
    `topic` VARCHAR(60) NOT NULL,
    `topic_label` VARCHAR(150) NOT NULL,
    `message` TEXT NOT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `site_settings` (
    `id` INT NOT NULL PRIMARY KEY,
    `site_name` VARCHAR(100) NOT NULL,
    `site_title_suffix` VARCHAR(255) NOT NULL,
    `logo_url` LONGTEXT NOT NULL,
    `footer_desc` TEXT NOT NULL,
    `address` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(40) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `working_hours` VARCHAR(150) NOT NULL,
    `hero_banner_url` LONGTEXT NOT NULL,
    `hero_tag` VARCHAR(100) NOT NULL,
    `hero_title` VARCHAR(255) NOT NULL,
    `hero_desc` TEXT NOT NULL,
    `promo_banner1_url` LONGTEXT NOT NULL,
    `promo_title1` VARCHAR(255) NOT NULL,
    `promo_desc1` VARCHAR(500) NOT NULL,
    `promo_banner2_url` LONGTEXT NOT NULL,
    `promo_title2` VARCHAR(255) NOT NULL,
    `promo_desc2` VARCHAR(500) NOT NULL,
    `bank_code` VARCHAR(30) NOT NULL,
    `bank_name` VARCHAR(255) NOT NULL,
    `bank_bin` VARCHAR(20) NOT NULL,
    `account_number` VARCHAR(40) NOT NULL,
    `account_name` VARCHAR(120) NOT NULL,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `auth_attempts` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `action_key` VARCHAR(40) NOT NULL DEFAULT 'login',
    `ip_address` VARCHAR(64) NOT NULL,
    `identifier` VARCHAR(150) NOT NULL DEFAULT '',
    `failed_count` INT NOT NULL DEFAULT 0,
    `locked_until` DATETIME NULL,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY `uq_auth_attempt` (`action_key`, `ip_address`, `identifier`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `categories` (`id`, `label`, `short_label`, `icon`, `description`, `sort_order`) VALUES ('laptop', 'Laptop', 'Laptop', 'fa-laptop', 'Laptop Gaming, Văn Phòng, Laptop AI & Đồ Hoạ', 1);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('laptop-gaming', 'laptop', 'Laptop Gaming', 1);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('laptop-office', 'laptop', 'Laptop Văn Phòng', 2);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('laptop-ai', 'laptop', 'Laptop AI', 3);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('laptop-creator', 'laptop', 'Laptop Đồ Hoạ & Creator', 4);
INSERT INTO `categories` (`id`, `label`, `short_label`, `icon`, `description`, `sort_order`) VALUES ('pc', 'PC Theo Phân Khúc', 'PC', 'fa-desktop', 'Cấu hình PC từ Văn Phòng tới Gaming & Workstation', 2);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('pc-office', 'pc', 'PC Văn Phòng', 1);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('pc-gaming-mid', 'pc', 'PC Gaming Tầm Trung', 2);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('pc-gaming-high', 'pc', 'PC Gaming Cao Cấp', 3);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('pc-workstation', 'pc', 'PC Đồ Hoạ & AI', 4);
INSERT INTO `categories` (`id`, `label`, `short_label`, `icon`, `description`, `sort_order`) VALUES ('linh-kien', 'Linh Kiện PC', 'Linh kiện PC', 'fa-microchip', 'CPU, Mainboard, RAM, Card đồ họa, Ổ cứng, Nguồn, Thùng Case', 3);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('lk-cpu', 'linh-kien', 'CPU - Vi xử lý', 1);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('lk-main', 'linh-kien', 'Mainboard - Bo mạch chủ', 2);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('lk-ram', 'linh-kien', 'RAM - Bộ nhớ trong', 3);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('lk-vga', 'linh-kien', 'Card đồ họa (VGA)', 4);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('lk-ssd', 'linh-kien', 'Ổ cứng (SSD / HDD)', 5);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('lk-psu', 'linh-kien', 'Nguồn máy tính (PSU)', 6);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('lk-case', 'linh-kien', 'Thùng Case (Vỏ máy)', 7);
INSERT INTO `categories` (`id`, `label`, `short_label`, `icon`, `description`, `sort_order`) VALUES ('phu-kien', 'Phụ Kiện', 'Phụ kiện', 'fa-keyboard', 'Màn hình, Bàn phím, Chuột, Tai nghe, Máy in', 4);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('pk-man-hinh', 'phu-kien', 'Màn hình máy tính', 1);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('pk-ban-phim', 'phu-kien', 'Bàn phím cơ', 2);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('pk-chuot', 'phu-kien', 'Chuột máy tính', 3);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('pk-tai-nghe', 'phu-kien', 'Tai nghe Gaming', 4);
INSERT INTO `subcategories` (`id`, `category_id`, `label`, `sort_order`) VALUES ('pk-may-in', 'phu-kien', 'Máy in & Thiết bị VP', 5);

INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP01', 'TZ-2026-SCAR16', 'Laptop Gaming ASUS ROG Strix SCAR 16 (2026)', 'ASUS', 'laptop', 'laptop-gaming', 'hot', 1, 69990000, 76990000, 61500000, 8, 'i9-14900HX • RTX 4080 12GB • 32GB DDR5 • 1TB SSD', 0, '<p><strong>ASUS ROG Strix SCAR 16</strong> là cỗ máy chiến game và làm đồ họa 3D hạng nặng dành cho game thủ chuyên nghiệp.</p>\n            <h4>Hiệu năng dẫn đầu phân khúc</h4>\n            <ul>\n                <li>Sức mạnh vượt trội từ CPU Intel Core i9-14900HX kết hợp GPU RTX 4080 TGP 175W.</li>\n                <li>Màn hình Mini-LED 240Hz độ sáng 1100 nits tái tạo màu sắc chuẩn xác cho cả chơi game FPS lẫn dựng phim.</li>\n                <li>Bàn phím Per-Key RGB cùng dải LED gầm Aura Sync nổi bật.</li>\n            </ul>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP01', 'assets/image/laptop/scar16_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP01', 'assets/image/laptop/scar16_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP01', 'Tiêu chuẩn (32GB / 1TB SSD)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP01', 'Nâng cấp RAM 64GB (+2.400.000₫)', 2400000, 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP01', 'Nâng cấp SSD 2TB (+1.900.000₫)', 1900000, 2);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP01', 'Tặng Balo ROG Archer Gaming trị giá 2.200.000₫', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP01', 'Tặng Chuột không dây ASUS ROG Gladius III', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP01', 'Giảm thêm 500.000₫ cho Học sinh - Sinh viên', 2);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP01', 'Miễn phí vệ sinh, tra keo tản nhiệt kim loại lỏng trọn đời', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP01', 'Vi xử lý (CPU)', 'Intel Core i9-14900HX (24 nhân 32 luồng, tối đa 5.8GHz)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP01', 'Card đồ họa (GPU)', 'NVIDIA GeForce RTX 4080 12GB GDDR6 (175W TGP)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP01', 'RAM', '32GB DDR5 5600MHz (2 khe, tối đa 64GB)', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP01', 'Ổ cứng', '1TB PCIe 4.0 NVMe M.2 Performance SSD', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP01', 'Màn hình', '16 inch ROG Nebula HDR Mini-LED QHD+ 240Hz, 100% DCI-P3', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP01', 'Hệ thống tản nhiệt', 'ROG Intelligent Cooling 3 quạt + Keo kim loại lỏng', 5);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP01', 'Pin & Trọng lượng', '90WHrs • 2.5 kg', 6);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP01', 'cpu-intel');
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP01', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP02', 'TZ-2026-LEGION5', 'Laptop Lenovo Legion Pro 5 16IRX9', 'Lenovo', 'laptop', 'laptop-gaming', 'sale', 0, 42990000, 47990000, 37500000, 11, 'i7-14650HX • RTX 4070 8GB • 32GB • 1TB SSD', 0, '<p><strong>Lenovo Legion Pro 5</strong> kết hợp thiết kế tối giản sang trọng với hiệu suất tản nhiệt ColdFront mát mẻ ổn định.</p>\n            <ul>\n                <li>Chip AI LA1 tự động tối ưu điện năng giữa CPU và GPU theo từng tựa game.</li>\n                <li>Hệ thống cổng kết nối bố trí phía sau giúp góc setup gọn gàng.</li>\n            </ul>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP02', 'assets/image/laptop/legion5_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP02', 'assets/image/laptop/legion5_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP02', 'Tiêu chuẩn (32GB / 1TB SSD)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP02', 'Nâng cấp SSD 2TB (+1.900.000₫)', 1900000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP02', 'Tặng Balo Lenovo Legion Armored chính hãng', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP02', 'Tặng Lót chuột Gaming khổ lớn T-ZONE', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP02', 'Hỗ trợ trả góp 0% lãi suất qua thẻ tín dụng', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP02', 'Vi xử lý (CPU)', 'Intel Core i7-14650HX (16 nhân 24 luồng, up to 5.2GHz)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP02', 'Card đồ họa (GPU)', 'NVIDIA GeForce RTX 4070 8GB GDDR6 (140W)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP02', 'RAM', '32GB DDR5-5600MHz', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP02', 'Ổ cứng', '1TB SSD M.2 PCIe 4.0x4 NVMe', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP02', 'Màn hình', '16 inch WQXGA (2560x1600) IPS 240Hz, 500 nits, 100% sRGB', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP02', 'Tản nhiệt', 'Legion ColdFront tích hợp chip AI LA1', 5);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP02', 'Trọng lượng', '2.5 kg', 6);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP02', 'cpu-intel');
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP02', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP03', 'TZ-2026-NITRO16', 'Laptop Gaming Acer Nitro 16 Phoenix', 'Acer', 'laptop', 'laptop-gaming', 'hot', 1, 24990000, 29990000, 21400000, 15, 'Ryzen 7 7840HS • RTX 4050 6GB • 16GB • 512GB', 0, '<p><strong>Acer Nitro 16 Phoenix</strong> là lựa chọn gaming quốc dân tầm trung với màn hình chuẩn màu 100% sRGB tỷ lệ 16:10 rộng rãi.</p>\n            <ul>\n                <li>Keo tản nhiệt kim loại lỏng giúp CPU Ryzen 7 duy trì xung nhịp cao ổn định.</li>\n                <li>Phù hợp cho sinh viên IT, thiết kế 2D/3D và chiến mượt mọi tựa game AAA ở Full HD+.</li>\n            </ul>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP03', 'assets/image/laptop/nitro16_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP03', 'assets/image/laptop/nitro16_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP03', 'Tiêu chuẩn (16GB / 512GB)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP03', 'Nâng cấp RAM 32GB (+1.200.000₫)', 1200000, 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP03', 'Nâng cấp SSD 1TB (+950.000₫)', 950000, 2);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP03', 'Tặng Balo Predator Utility + Chuột Gaming', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP03', 'Giảm thêm 500.000₫ cho Tân sinh viên', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP03', 'Bảo hành nhanh 3S1 chính hãng Acer', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP03', 'Vi xử lý (CPU)', 'AMD Ryzen 7 7840HS (8 nhân 16 luồng, up to 5.1GHz)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP03', 'Card đồ họa (GPU)', 'NVIDIA GeForce RTX 4050 6GB GDDR6', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP03', 'RAM', '16GB DDR5 5600MHz', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP03', 'Ổ cứng', '512GB PCIe NVMe SSD', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP03', 'Màn hình', '16 inch WUXGA (1920x1200) 165Hz, 100% sRGB, 400 nits', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP03', 'Trọng lượng', '2.6 kg', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP03', 'cpu-amd');
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP03', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP04', 'TZ-2026-KATANA15', 'Laptop Gaming MSI Katana 15 B13VEK', 'MSI', 'laptop', 'laptop-gaming', 'sale', 0, 21990000, 25490000, 18900000, 9, 'i7-13620H • RTX 4050 6GB • 16GB • 512GB SSD', 0, '<p><strong>MSI Katana 15</strong> mang thiết kế sắc bén, bàn phím RGB 4 vùng cùng hiệu năng ổn định trong phân khúc giá dễ tiếp cận.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP04', 'assets/image/laptop/katana15_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP04', 'assets/image/laptop/katana15_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP04', 'Tiêu chuẩn (16GB / 512GB)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP04', 'Nâng cấp RAM 32GB (+1.200.000₫)', 1200000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP04', 'Tặng Balo MSI Essential Backpack', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP04', 'Tặng Chuột Gaming MSI M99 Pro', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP04', 'Cài đặt phần mềm học tập & tối ưu Windows miễn phí', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP04', 'Vi xử lý (CPU)', 'Intel Core i7-13620H (10 nhân 16 luồng)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP04', 'Card đồ họa (GPU)', 'NVIDIA GeForce RTX 4050 6GB GDDR6', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP04', 'RAM', '16GB DDR5 5200MHz', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP04', 'Ổ cứng', '512GB NVMe PCIe Gen4 SSD', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP04', 'Màn hình', '15.6 inch FHD IPS 144Hz', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP04', 'Trọng lượng', '2.25 kg', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP04', 'cpu-intel');
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP04', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP05', 'TZ-2026-MBP14', 'Apple MacBook Pro 14 inch M3 Pro (18GB / 512GB)', 'Apple', 'laptop', 'laptop-creator', 'new', 0, 48990000, 52990000, 43200000, 7, 'Apple M3 Pro • 18GB Unified • 512GB • Liquid Retina XDR', 0, '<p><strong>MacBook Pro 14 M3 Pro</strong> là chuẩn mực cho lập trình viên, nhà dựng phim và thiết kế đồ họa di động.</p>\n            <ul>\n                <li>Màn hình Liquid Retina XDR 1600 nits hiển thị dải màu P3 tuyệt đẹp.</li>\n                <li>Thời lượng pin cả ngày dài mà hiệu năng vẫn đạt tối đa ngay cả khi không cắm sạc.</li>\n            </ul>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP05', 'assets/image/laptop/macbook14_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP05', 'assets/image/laptop/macbook14_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP05', 'M3 Pro 18GB / 512GB', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP05', 'M3 Pro 18GB / 1TB (+4.500.000₫)', 4500000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP05', 'Tặng Túi chống sốc Tomtoc cao cấp', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP05', 'Tặng Hub chuyển đổi Type-C đa năng 6-in-1', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP05', 'Bảo hành chính hãng Apple Việt Nam 12 tháng', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP05', 'Chip xử lý', 'Apple M3 Pro (11-core CPU, 14-core GPU, 16-core Neural Engine)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP05', 'Bộ nhớ RAM', '18GB Unified Memory', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP05', 'Ổ cứng', '512GB SSD tốc độ cao', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP05', 'Màn hình', '14.2 inch Liquid Retina XDR (3024x1964) ProMotion 120Hz', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP05', 'Thời lượng pin', 'Lên đến 18 giờ phát video', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP05', 'Trọng lượng', '1.61 kg • Vỏ nhôm nguyên khối Space Black', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP05', 'cpu-apple');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP06', 'TZ-2026-XPS15', 'Laptop Dell XPS 15 9530 OLED Touch', 'Dell', 'laptop', 'laptop-creator', 'hot', 0, 44500000, 49900000, 38900000, 4, 'i7-13700H • RTX 4060 • 16GB • 1TB • 3.5K OLED Touch', 0, '<p><strong>Dell XPS 15 9530</strong> mang vẻ đẹp doanh nhân tinh tế kết hợp màn hình OLED 3.5K cảm ứng siêu sắc nét cùng GPU RTX 4060.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP06', 'assets/image/laptop/xps15_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP06', 'assets/image/laptop/xps15_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP06', 'Tiêu chuẩn (16GB / 1TB SSD)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP06', 'Nâng cấp RAM 32GB (+1.500.000₫)', 1500000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP06', 'Tặng Túi da chống sốc cao cấp T-ZONE', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP06', 'Tặng Chuột không dây văn phòng cao cấp', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP06', 'Hỗ trợ bảo hành Dell ProSupport tận nơi', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP06', 'Vi xử lý (CPU)', 'Intel Core i7-13700H (14 nhân 20 luồng)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP06', 'Card đồ họa (GPU)', 'NVIDIA GeForce RTX 4060 8GB GDDR6', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP06', 'RAM', '16GB DDR5 4800MHz', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP06', 'Ổ cứng', '1TB M.2 PCIe NVMe SSD', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP06', 'Màn hình', '15.6 inch 3.5K (3456x2160) OLED Cảm ứng, viền InfinityEdge', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP06', 'Trọng lượng', '1.86 kg • Nhôm CNC & Sợi Carbon', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP06', 'cpu-intel');
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP06', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP07', 'TZ-2026-ZENBOOK14', 'Laptop ASUS Zenbook 14 OLED AI (UX3405)', 'ASUS', 'laptop', 'laptop-ai', 'new', 0, 26490000, 29990000, 22900000, 14, 'Core Ultra 7 155H • 16GB • 1TB SSD • 3K OLED 120Hz', 0, '<p><strong>ASUS Zenbook 14 OLED AI</strong> trang bị chip Intel Core Ultra tích hợp nhân AI chuyên dụng, mỏng nhẹ chỉ 1.2kg cho công việc di chuyển liên tục.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP07', 'assets/image/laptop/zenbook14_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP07', 'assets/image/laptop/zenbook14_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP07', 'Core Ultra 7 / 16GB / 1TB', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP07', 'Bản RAM 32GB / 1TB (+2.500.000₫)', 2500000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP07', 'Tặng Bao da chính hãng ASUS Zenbook', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP07', 'Tặng Chuột không dây Silent', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP07', 'Tặng gói Office bản quyền 1 năm', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP07', 'Vi xử lý (CPU)', 'Intel Core Ultra 7 155H (tích hợp NPU Intel AI Boost)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP07', 'Đồ họa', 'Intel Arc Graphics', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP07', 'RAM', '16GB LPDDR5X on board', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP07', 'Ổ cứng', '1TB M.2 NVMe PCIe 4.0 SSD', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP07', 'Màn hình', '14 inch 3K (2880x1800) Lumina OLED 120Hz', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP07', 'Trọng lượng', 'Siêu nhẹ chỉ 1.2 kg • Mỏng 14.9mm', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP07', 'cpu-intel');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP08', 'TZ-2026-ENVY360', 'Laptop HP Envy x360 14 2-in-1 AI', 'HP', 'laptop', 'laptop-office', 'sale', 0, 22990000, 26500000, 19600000, 10, 'Ryzen 7 8840HS • 16GB • 512GB • Cảm ứng xoay 360°', 0, '<p><strong>HP Envy x360 14</strong> linh hoạt chuyển đổi giữa laptop và máy tính bảng, phục vụ hoàn hảo cho ghi chú, thuyết trình và sáng tạo nội dung.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP08', 'assets/image/laptop/envy360_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP08', 'assets/image/laptop/envy360_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP08', 'Tiêu chuẩn (16GB / 512GB)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP08', 'Kèm Bút cảm ứng HP Rechargeable (+1.100.000₫)', 1100000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP08', 'Tặng Túi chống sốc thời trang HP', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP08', 'Tặng Chuột Bluetooth đa thiết bị', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP08', 'Bảo hành tận nhà HP VIP Care', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP08', 'Vi xử lý (CPU)', 'AMD Ryzen 7 8840HS tích hợp Ryzen AI', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP08', 'Đồ họa', 'AMD Radeon 780M Graphics', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP08', 'RAM', '16GB LPDDR5-6400MHz', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP08', 'Ổ cứng', '512GB PCIe Gen4 NVMe M.2 SSD', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP08', 'Màn hình', '14 inch 2.8K OLED cảm ứng xoay gập 360 độ', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP08', 'Trọng lượng', '1.39 kg', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP08', 'cpu-amd');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP09', 'TZ-2026-PC-BATTLE', 'PC Gaming T-ZONE Battle Pro RTX 4060', 'ASUS', 'pc', 'pc-gaming-mid', 'sale', 1, 19990000, 23490000, 16800000, 12, 'i5-13400F • RTX 4060 8GB • 16GB DDR4 • 500GB NVMe', 0, '<p><strong>PC Gaming Battle Pro</strong> tối ưu hiệu năng/giá thành, chiến mượt các game Esport ở 240+ FPS và game AAA ở mức thiết lập High/Ultra Full HD.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP09', 'assets/image/pc/battle_pro_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP09', 'assets/image/pc/battle_pro_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP09', 'Tiêu chuẩn (16GB / 500GB SSD)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP09', 'Nâng cấp RAM 32GB (+1.200.000₫)', 1200000, 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP09', 'Nâng cấp SSD 1TB (+900.000₫)', 900000, 2);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP09', 'Tặng Bộ Phím Chuột Gaming LED RGB', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP09', 'Miễn phí lắp ráp, đi dây thẩm mỹ & cài đặt Windows', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP09', 'Tặng Lót chuột cỡ lớn 80x30cm', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP09', 'CPU', 'Intel Core i5-13400F (10 nhân 16 luồng, up to 4.6GHz)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP09', 'Mainboard', 'ASUS PRIME B760M-K D4', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP09', 'VGA', 'ASUS Dual GeForce RTX 4060 OC 8GB', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP09', 'RAM', '16GB (2x8GB) DDR4 3200MHz RGB', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP09', 'SSD', '500GB NVMe PCIe Gen 4.0', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP09', 'Nguồn & Vỏ Case', '650W 80 Plus Bronze • Case Kính cường lực 4 Fan ARGB', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP09', 'cpu-intel');
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP09', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP10', 'TZ-2026-PC-DRAGON', 'PC Gaming MSI Dragon Fire RTX 4070 Super', 'MSI', 'pc', 'pc-gaming-high', 'hot', 0, 34990000, 39990000, 30100000, 6, 'i7-14700K • RTX 4070 Super • 32GB DDR5 • 1TB NVMe', 0, '<p><strong>MSI Dragon Fire</strong> chinh phục độ phân giải 2K 144Hz+ trên các bom tấn AAA, đồng thời hỗ trợ livestream và dựng video 4K mượt mà.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP10', 'assets/image/pc/dragon_fire_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP10', 'assets/image/pc/dragon_fire_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP10', 'Tiêu chuẩn (32GB DDR5 / 1TB)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP10', 'Nâng cấp SSD 2TB (+1.900.000₫)', 1900000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP10', 'Tặng Tản nhiệt nước AIO ARGB 240mm lắp sẵn', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP10', 'Tặng USB WiFi Dual Band tốc độ cao', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP10', 'Bảo hành phần cứng chính hãng 36 tháng theo từng linh kiện', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP10', 'CPU', 'Intel Core i7-14700K (20 nhân 28 luồng, up to 5.6GHz)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP10', 'Mainboard', 'MSI PRO Z790-P WIFI DDR5', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP10', 'VGA', 'MSI GeForce RTX 4070 SUPER 12GB GAMING X SLIM', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP10', 'RAM', '32GB (2x16GB) DDR5 6000MHz RGB', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP10', 'SSD', '1TB Kingston KC3000 PCIe 4.0 NVMe', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP10', 'Nguồn & Tản nhiệt', '750W 80 Plus Gold Full Modular • Tản nước AIO 240mm', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP10', 'cpu-intel');
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP10', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP11', 'TZ-2026-PC-CREATOR', 'PC Đồ Hoạ Creator Master AI (Ryzen 9 / RTX 4080 Super)', 'ASUS', 'pc', 'pc-workstation', 'new', 0, 52990000, 58990000, 45800000, 5, 'Ryzen 9 7950X • RTX 4080 Super • 64GB DDR5 • 2TB SSD', 0, '<p><strong>Creator Master AI</strong> được tối ưu chuyên biệt cho Render 3D, kiến trúc Lumion/V-Ray, dựng phim 8K và huấn luyện mô hình AI cục bộ.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP11', 'assets/image/pc/creator_master_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP11', 'assets/image/pc/creator_master_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP11', 'Tiêu chuẩn (64GB DDR5 / 2TB)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP11', 'Nâng cấp RAM 128GB (+4.800.000₫)', 4800000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP11', 'Tặng Gói tản nhiệt nước AIO 360mm cao cấp', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP11', 'Giao lắp tận nơi & cân màu màn hình miễn phí', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP11', 'Hỗ trợ cài đặt bộ phần mềm Adobe / Blender / AI Local', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP11', 'CPU', 'AMD Ryzen 9 7950X (16 nhân 32 luồng, up to 5.7GHz)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP11', 'Mainboard', 'ASUS ProArt X670E-CREATOR WIFI', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP11', 'VGA', 'ASUS ProArt GeForce RTX 4080 SUPER 16GB', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP11', 'RAM', '64GB (2x32GB) DDR5 6000MHz', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP11', 'SSD', '2TB Samsung 990 Pro PCIe 4.0 NVMe', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP11', 'Nguồn', '850W 80 Plus Gold ATX 3.0', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP11', 'cpu-amd');
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP11', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP12', 'TZ-2026-PC-TITAN', 'PC Gaming Titan Ultra Flagship RTX 4090', 'ASUS', 'pc', 'pc-gaming-high', 'hot', 0, 89990000, 98990000, 78500000, 3, 'i9-14900KS • RTX 4090 24GB • 64GB DDR5 • 2TB NVMe', 0, '<p><strong>Titan Ultra Flagship</strong> là cấu hình đầu bảng không thỏa hiệp cho gaming 4K Ray Tracing max setting và đồ họa chuyên sâu.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP12', 'assets/image/pc/titan_ultra_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP12', 'assets/image/pc/titan_ultra_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP12', 'Tiêu chuẩn (64GB / 2TB)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP12', 'Nâng cấp 4TB RAID0 (+3.800.000₫)', 3800000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP12', 'Tặng Tản nhiệt nước AIO ROG Ryujin III 360', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP12', 'Tặng Giá đỡ VGA chống xệ ARGB', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP12', 'Bảo hành VIP 1 đổi 1 linh kiện trong 3 tháng đầu', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP12', 'CPU', 'Intel Core i9-14900KS (24 nhân 32 luồng, up to 6.2GHz)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP12', 'Mainboard', 'ASUS ROG Maximus Z790 Hero', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP12', 'VGA', 'ASUS ROG Strix GeForce RTX 4090 24GB GDDR6X', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP12', 'RAM', '64GB DDR5 6400MHz Corsair Dominator Titanium', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP12', 'SSD', '2TB PCIe 4.0 NVMe tốc độ 7450MB/s', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP12', 'Nguồn', '1000W 80 Plus Platinum PCIe 5.0', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP12', 'cpu-intel');
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP12', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP13', 'TZ-2026-OLED27', 'Màn Hình ASUS ROG Swift OLED PG27AQDM 27" 240Hz', 'ASUS', 'phu-kien', 'pk-man-hinh', 'hot', 1, 18990000, 22990000, 16200000, 10, '27 inch 2K QHD WOLED • 240Hz • 0.03ms • G-Sync', 0, '<p><strong>ASUS ROG Swift OLED PG27AQDM</strong> sở hữu tấm nền OLED cho màu đen tuyệt đối và tốc độ phản hồi 0.03ms gần như tức thời.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP13', 'assets/image/linh-kien/rog_oled27_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP13', 'assets/image/linh-kien/rog_oled27_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP13', 'Màn hình chuẩn (Fullbox)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP13', 'Kèm Arm nâng màn hình HumanMotion (+850.000₫)', 850000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP13', 'Tặng Cáp DisplayPort 1.4 bọc dù chuẩn VESA', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP13', 'Miễn phí kiểm tra điểm chết trước khi giao', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP13', 'Bảo hành chính hãng ASUS 36 tháng', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP13', 'Kích thước & Tấm nền', '26.5 inch Anti-glare WOLED', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP13', 'Độ phân giải', '2560 x 1440 (2K QHD)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP13', 'Tần số quét & Phản hồi', '240Hz • 0.03ms (GTG)', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP13', 'Độ phủ màu', '99% DCI-P3, Delta E < 2', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP13', 'Công nghệ đồng bộ', 'NVIDIA G-SYNC Compatible, FreeSync Premium', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP13', 'Cổng kết nối', '2x HDMI 2.0, 1x DisplayPort 1.4, USB Hub', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP13', 'man-hinh');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP14', 'TZ-2026-AKKO5075', 'Bàn Phím Cơ AKKO 5075B Plus Wireless RGB', 'AKKO', 'phu-kien', 'pk-ban-phim', 'sale', 0, 1890000, 2390000, 1420000, 25, 'Layout 75% • Gasket Mount • Hotswap 5 Pin • 3 Mode', 0, '<p><strong>AKKO 5075B Plus</strong> mang lại cảm giác gõ êm ái, âm thanh trầm ấm nhờ cấu trúc Gasket Mount và foam tiêu âm nhiều lớp.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP14', 'assets/image/linh-kien/akko_kbd_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP14', 'assets/image/linh-kien/akko_kbd_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP14', 'AKKO V3 Cream Yellow Switch (Linear)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP14', 'AKKO V3 Cream Blue Switch (Tactile)', 0, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP14', 'Tặng Keycap PBT bổ sung + Keypuller kim loại', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP14', 'Bảo hành đổi mới 12 tháng chính hãng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP14', 'Layout', '75% (82 phím + Núm xoay âm lượng kim loại)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP14', 'Kết nối', '3 Mode (USB Type-C, Bluetooth 5.0, Wireless 2.4GHz)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP14', 'Switch & Hotswap', 'AKKO V3 Pro Switch • Hotswap 5 pin', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP14', 'Keycap', 'PBT Double-Shot ASA Profile', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP14', 'Cấu trúc', 'Gasket Mount có sẵn Foam tiêu âm Poron', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP14', 'Pin', '3000mAh', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP14', 'ban-phim');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP15', 'TZ-2026-G502X', 'Chuột Gaming Logitech G502 X Plus Lightspeed', 'Logitech', 'phu-kien', 'pk-chuot', 'new', 0, 3290000, 3890000, 2650000, 18, 'Cảm biến HERO 25K • Lightforce Switch • Lightspeed RGB', 0, '<p><strong>Logitech G502 X Plus</strong> nâng cấp huyền thoại G502 với switch quang-cơ Lightforce bền bỉ và trọng lượng nhẹ hơn đáng kể.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP15', 'assets/image/linh-kien/g502_mouse_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP15', 'assets/image/linh-kien/g502_mouse_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP15', 'Màu Đen (Black)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP15', 'Màu Trắng (White)', 0, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP15', 'Tặng Bàn di chuột Logitech G240 Cloth', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP15', 'Bảo hành chính hãng Logitech 24 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP15', 'Cảm biến', 'HERO 25K (100 - 25.600 DPI)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP15', 'Switch', 'Lightforce Hybrid Optical-Mechanical', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP15', 'Kết nối', 'Không dây LIGHTSPEED siêu nhanh / USB-C', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP15', 'Số nút lập trình', '13 nút tùy biến qua G HUB', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP15', 'Thời lượng pin', 'Lên đến 130 giờ (tắt RGB)', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP15', 'Trọng lượng', '106 g', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP15', 'chuot');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP16', 'TZ-2026-CLOUD3', 'Tai Nghe Gaming HyperX Cloud III Wireless', 'HyperX', 'phu-kien', 'pk-tai-nghe', 'sale', 0, 3490000, 4190000, 2790000, 20, 'Pin 120 giờ • Driver 53mm • DTS Headphone:X Spatial', 0, '<p><strong>HyperX Cloud III Wireless</strong> nổi bật với thời lượng pin kỷ lục 120 giờ cùng độ thoải mái đặc trưng cho các phiên chơi game dài.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP16', 'assets/image/linh-kien/hyperx_audio_1.jpg', 0);
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP16', 'assets/image/linh-kien/hyperx_audio_2.jpg', 1);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP16', 'Phiên bản Đen - Đỏ (Signature)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP16', 'Phiên bản Đen Tuyền (All Black)', 0, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP16', 'Tặng Giá treo tai nghe HyperX để bàn', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP16', 'Bảo hành chính hãng 24 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP16', 'Driver', '53mm Neodymium góc nghiêng công thái học', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP16', 'Âm thanh không gian', 'DTS Headphone:X Spatial Audio', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP16', 'Microphone', 'Mic tháo rời 10mm khử ồn, có đèn LED báo tắt tiếng', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP16', 'Kết nối', 'Wireless 2.4GHz USB-C / USB-A Dongle', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP16', 'Thời lượng pin', 'Lên tới 120 giờ sử dụng liên tục', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP16', 'Đệm tai', 'Memory Foam bọc da êm ái', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP16', 'tai-nghe');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP17', 'TZ-2026-PC-OFFICES1', 'PC Văn Phòng T-ZONE Office S1 (i5-14400 / 16GB / 512GB)', 'ASUS', 'pc', 'pc-office', 'sale', 0, 11490000, 12990000, 9200000, 22, 'i5-14400 • 16GB DDR4 • 512GB NVMe • B760M', 0, '<p><strong>PC Văn Phòng T-ZONE Office S1</strong> được lắp ráp đồng bộ, chạy êm và tiết kiệm điện cho kế toán, văn phòng và học tập.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP17', 'assets/image/pc/pc_office_1.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP17', 'Tiêu chuẩn (16GB / 512GB SSD)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP17', 'Nâng cấp 32GB RAM / 1TB SSD (+2.100.000₫)', 2100000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP17', 'Tặng Bộ bàn phím chuột văn phòng Logitech MK120', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP17', 'Cài đặt sẵn Windows 11 Pro & Office bản quyền dùng thử', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP17', 'Bảo hành tận nơi doanh nghiệp 24 tháng', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP17', 'Vi xử lý (CPU)', 'Intel Core i5-14400 (10 nhân 16 luồng, up to 4.7GHz)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP17', 'Bo mạch chủ', 'ASUS PRIME B760M-K D4 chính hãng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP17', 'RAM', '16GB DDR4 3200MHz', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP17', 'Ổ cứng', '512GB SSD M.2 PCIe 4.0 NVMe', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP17', 'Nguồn (PSU)', '550W 80 Plus Bronze vận hành êm ái', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP17', 'Vỏ case', 'Mini Tower tối giản chuẩn doanh nghiệp', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP17', 'cpu-intel');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP18', 'TZ-2026-CPU-U7265K', 'CPU Intel Core Ultra 7 265K (20 Nhân / Up to 5.5GHz)', 'Intel', 'linh-kien', 'lk-cpu', 'new', 0, 10990000, 11890000, 9300000, 18, '20 Nhân (8P+12E) • Socket LGA1851 • NPU AI 13 TOPS', 0, '<p><strong>Intel Core Ultra 7 265K</strong> mang lại hiệu năng đơn nhân/đa nhân vượt trội cùng khả năng kiểm soát nhiệt độ ấn tượng cho PC Gaming & AI.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP18', 'assets/image/linh-kien/cpu_intel_ultra.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP18', 'Full Box Chính Hãng (Không kèm tản)', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP18', 'Miễn phí tra keo tản nhiệt cao cấp khi lắp đặt tại T-ZONE', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP18', 'Bảo hành chính hãng Intel 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP18', 'Dòng CPU', 'Intel Core Ultra 7 Desktop Series 2', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP18', 'Số nhân / luồng', '20 nhân (8 P-core + 12 E-core) / 20 luồng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP18', 'Xung nhịp Turbo', 'Tối đa 5.5 GHz', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP18', 'Bộ nhớ đệm', '30MB L3 Smart Cache', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP18', 'Socket', 'LGA 1851 • Hỗ trợ DDR5 & PCIe 5.0', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP18', 'Tích hợp AI', 'Intel AI Boost NPU 13 TOPS', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP18', 'cpu-intel');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP19', 'TZ-2026-MAIN-Z790A', 'Mainboard ASUS ROG STRIX Z790-A GAMING WIFI II', 'ASUS', 'linh-kien', 'lk-main', 'hot', 0, 8990000, 9990000, 7400000, 12, 'LGA 1700 • DDR5 • 5x M.2 • WiFi 7 • 16+1+2 Phase VRM', 0, '<p><strong>ASUS ROG STRIX Z790-A GAMING WIFI II</strong> sở hữu giáp tản nhiệt trắng bạc cao cấp, sẵn sàng cân tốt i7/i9 ép xung.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP19', 'assets/image/linh-kien/main_z790.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP19', 'Bản ATX WiFi 7 Chính hãng', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP19', 'Miễn phí cập nhật BIOS mới nhất tại cửa hàng', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP19', 'Bảo hành chính hãng ASUS 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP19', 'Socket & Chipset', 'Intel LGA 1700 • Chipset Z790 ATX', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP19', 'RAM hỗ trợ', '4x DDR5 DIMM tối đa 192GB (8000+ MT/s OC)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP19', 'Khe mở rộng', '1x PCIe 5.0 x16 SafeSlot • 5x M.2 NVMe', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP19', 'Kết nối mạng', 'WiFi 7 • Ethernet Intel 2.5Gb', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP19', 'Cấp nguồn', '16+1+2 Power Stages 70A cực mát', 4);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP19', 'mainboard');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP20', 'TZ-2026-RAM-COR32', 'RAM Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz', 'Corsair', 'linh-kien', 'lk-ram', 'sale', 1, 3490000, 3990000, 2800000, 30, '32GB (2x16GB) DDR5 • Bus 6000MHz • CL30 • iCUE RGB', 0, '<p><strong>Corsair Vengeance RGB DDR5 32GB 6000MHz</strong> mang đến băng thông cao cho Gaming, Premiere, After Effects và đa nhiệm mượt mà.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP20', 'assets/image/linh-kien/ram_ddr5.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP20', 'Kit 32GB (2x16GB) 6000MHz Đen RGB', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP20', 'Kit 64GB (2x32GB) 6000MHz (+3.200.000₫)', 3200000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP20', 'Hỗ trợ lắp đặt & bật XMP/EXPO miễn phí', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP20', 'Bảo hành chính hãng 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP20', 'Dung lượng', '32GB (2 thanh 16GB Dual-Channel)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP20', 'Chuẩn bộ nhớ', 'DDR5 6000MT/s', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP20', 'Độ trễ (CAS)', 'CL30-36-36-76', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP20', 'Ép xung', 'Intel XMP 3.0 & AMD EXPO', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP20', 'LED RGB', '10 vùng LED RGB tùy chỉnh qua Corsair iCUE', 4);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP20', 'ram');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP21', 'TZ-2026-VGA-4070S', 'Card Màn Hình MSI GeForce RTX 4070 SUPER 12GB GAMING X SLIM', 'MSI', 'linh-kien', 'lk-vga', 'hot', 0, 18490000, 20490000, 15800000, 9, '12GB GDDR6X • 7168 CUDA Cores • DLSS 3.5 • 3 Fan Tri Frozr 3', 0, '<p><strong>MSI RTX 4070 SUPER GAMING X SLIM</strong> là chiếc VGA tối ưu nhất cho màn hình 2K 144Hz–240Hz và render AI Stable Diffusion, Blender.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP21', 'assets/image/linh-kien/vga_rtx4070s.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP21', 'MSI Gaming X Slim 12GB OC', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP21', 'Tặng Giá đỡ VGA chống xệ MSI chính hãng', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP21', 'Tặng dây nguồn 12VHPWR 16-pin chuẩn ATX 3.0', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP21', 'Bảo hành 36 tháng chính hãng', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP21', 'GPU', 'NVIDIA GeForce RTX 4070 SUPER (Ada Lovelace)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP21', 'VRAM', '12GB GDDR6X 192-bit', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP21', 'Nhân CUDA', '7168 nhân • Hỗ trợ Ray Tracing & DLSS 3.5', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP21', 'Hệ thống tản nhiệt', 'TRI FROZR 3 với 3 quạt TORX Fan 5.0', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP21', 'Nguồn khuyến nghị', '650W trở lên', 4);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP21', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP22', 'TZ-2026-SSD-990PRO2T', 'Ổ Cứng SSD Samsung 990 PRO 2TB M.2 PCIe 4.0 NVMe', 'Samsung', 'linh-kien', 'lk-ssd', 'hot', 1, 4590000, 5290000, 3800000, 25, '2TB NVMe Gen4 • Đọc 7450MB/s • Ghi 6900MB/s', 0, '<p><strong>Samsung 990 PRO 2TB</strong> đạt ngưỡng tốc độ tối đa của chuẩn PCIe Gen4, load game nặng và dựng video 4K tức thì.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP22', 'assets/image/linh-kien/ssd_990pro.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP22', 'Dung lượng 2TB PCIe 4.0', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP22', 'Bản kèm tản nhiệt Heatsink PS5/PC (+350.000₫)', 350000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP22', 'Miễn phí sao lưu chuyển hệ điều hành từ ổ cũ sang SSD mới', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP22', 'Bảo hành chính hãng 60 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP22', 'Dung lượng', '2TB M.2 2280', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP22', 'Giao tiếp', 'PCIe Gen 4.0 x4, NVMe 2.0', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP22', 'Tốc độ đọc tuần tự', 'Lên tới 7.450 MB/s', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP22', 'Tốc độ ghi tuần tự', 'Lên tới 6.900 MB/s', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP22', 'Độ bền (TBW)', '1.200 TBW', 4);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP22', 'ssd');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP23', 'TZ-2026-PSU-RM850E', 'Nguồn Máy Tính Corsair RM850e 850W 80 Plus Gold ATX 3.0', 'Corsair', 'linh-kien', 'lk-psu', 'new', 0, 3290000, 3690000, 2650000, 19, '850W • 80 Plus Gold • Full Modular • PCIe 5.0 12VHPWR', 0, '<p><strong>Corsair RM850e</strong> cung cấp nguồn điện sạch ổn định, chuẩn ATX 3.0 kéo mượt các card RTX 4070 Super đến RTX 4080 Super.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP23', 'assets/image/linh-kien/psu_rm850e.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP23', 'Corsair RM850e 850W Full Modular', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP23', 'Tặng kèm dây nguồn 12VHPWR PCIe 5.0 zin', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP23', 'Bảo hành chính hãng 84 tháng (7 năm)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP23', 'Công suất thực', '850W', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP23', 'Hiệu suất', '80 PLUS Gold (>90%)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP23', 'Chuẩn nguồn', 'ATX 3.0 • PCIe 5.0 Ready', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP23', 'Cáp nguồn', 'Full Modular dễ đi dây gọn gàng', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP23', 'Quạt làm mát', '120mm Rifle Bearing hỗ trợ Zero RPM', 4);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP23', 'psu');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP24', 'TZ-2026-PRINTER-L2366', 'Máy In Laser Trắng Đen Brother HL-L2366DW WiFi Duplex', 'Brother', 'phu-kien', 'pk-may-in', 'sale', 0, 4190000, 4690000, 3450000, 14, 'In Laser 30 trang/phút • Đảo mặt tự động • WiFi / LAN', 0, '<p><strong>Brother HL-L2366DW</strong> bền bỉ, tốc độ cao, in 2 mặt tự động và in trực tiếp qua WiFi từ laptop lẫn điện thoại.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP24', 'assets/image/linh-kien/printer_brother.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP24', 'Máy in kèm hộp mực chính hãng', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP24', 'Kèm thêm 1 hộp mực TN-2385 dự phòng (+490.000₫)', 490000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP24', 'Tặng cáp USB 2.0 bọc lưới chống nhiễu', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP24', 'Hỗ trợ cài driver & chia sẻ in WiFi văn phòng từ xa miễn phí', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP24', 'Bảo hành chính hãng Brother 24 tháng', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP24', 'Loại máy in', 'Máy in Laser đen trắng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP24', 'Tốc độ in', '30 trang/phút (A4) • In 2 mặt tự động (Duplex)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP24', 'Độ phân giải', '2400 x 600 dpi sắc nét', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP24', 'Kết nối', 'WiFi không dây, LAN RJ45, USB 2.0', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP24', 'Hộp mực tiêu chuẩn', 'Brother TN-2385 (~2.600 trang)', 4);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP24', 'may-in');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP25', 'TZ-2026-CASE-4000D', 'Vỏ Case Corsair 4000D Airflow Tempered Glass (Đen)', 'Corsair', 'linh-kien', 'lk-case', 'new', 0, 2390000, 2790000, 1850000, 16, 'Mid-Tower ATX • Kính cường lực • Hỗ trợ Radiator 360mm', 0, '<p><strong>Corsair 4000D Airflow</strong> sở hữu thiết kế mặt trước dạng lưới tối ưu luồng gió mát, không gian đi dây RapidRoute rộng rãi và mặt kính cường lực khoe trọn linh kiện.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP25', 'assets/image/linh-kien/case_pc.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP25', 'Case tiêu chuẩn (Kèm 2 quạt 120mm)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP25', 'Kèm bộ 3 Fan Corsair AR120 RGB (+650.000₫)', 650000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP25', 'Miễn phí lắp ráp & đi dây giấu cáp khi build PC tại T-ZONE', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP25', 'Tặng bộ dây rút Velcro quản lý cáp thẩm mỹ', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP25', 'Bảo hành chính hãng Corsair 24 tháng', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP25', 'Chuẩn kích thước', 'Mid-Tower (Hỗ trợ Mini-ITX, Micro-ATX, ATX, E-ATX)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP25', 'Chất liệu', 'Thép cao cấp, mặt trước lưới thép Airflow, mặt hông kính cường lực', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP25', 'Hỗ trợ tản nhiệt nước', 'Phía trước lên tới 360mm • Phía trên 280mm', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP25', 'Chiều dài GPU tối đa', '360mm (Tương thích RTX 4080 / 4090)', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP25', 'Cổng kết nối trước', '1x USB 3.2 Gen 2 Type-C, 1x USB 3.0 Type-A, Audio 3.5mm', 4);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP25', 'case');

INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP26', 'TZ-2026-TP-E14G6', 'Laptop Lenovo ThinkPad E14 Gen 6 (Ultra 5 / 16GB / 512GB)', 'Lenovo', 'laptop', 'laptop-office', 'new', 0, 20990000, 23490000, 18200000, 14, 'Core Ultra 5 125U • 16GB DDR5 • 512GB SSD • 14" FHD+ IPS', 0, '<p><strong>Lenovo ThinkPad E14 Gen 6</strong> là chuẩn mực laptop văn phòng doanh nhân bền bỉ với bàn phím gõ sướng hàng đầu và bảo mật phần cứng toàn diện.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP26', 'assets/image/laptop/thinkpad_e14.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP26', 'Tiêu chuẩn (Ultra 5 / 16GB / 512GB)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP26', 'Nâng cấp 32GB RAM / 1TB SSD (+2.400.000₫)', 2400000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP26', 'Tặng Túi chống sốc ThinkPad chính hãng', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP26', 'Tặng Chuột không dây Logitech Silent', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP26', 'Cài đặt Office & bảo trì vệ sinh miễn phí', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP26', 'Vi xử lý (CPU)', 'Intel Core Ultra 5 125U (12 nhân 14 luồng, AI Boost NPU)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP26', 'RAM', '16GB DDR5 5600MHz (2 khe nâng cấp tối đa 64GB)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP26', 'Ổ cứng', '512GB SSD M.2 NVMe PCIe 4.0', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP26', 'Màn hình', '14 inch WUXGA (1920x1200) IPS chống chói 300 nits', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP26', 'Bàn phím & Bảo mật', 'Bàn phím ThinkPad có TrackPoint, Cảm biến vân tay, IR FaceID', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP26', 'Trọng lượng', '1.44 kg • Vỏ nhôm đạt chuẩn quân đội MIL-STD-810H', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP26', 'cpu-intel');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP27', 'TZ-2026-DELL-5440', 'Laptop Dell Inspiron 14 5440 (Core i5-1334U / 16GB / 512GB)', 'Dell', 'laptop', 'laptop-office', 'sale', 1, 16490000, 18990000, 14100000, 18, 'Core i5-1334U • 16GB DDR5 • 512GB SSD • 14" FHD+ 16:10', 0, '<p><strong>Dell Inspiron 14 5440</strong> mang thiết kế tối giản thanh lịch, hiệu năng mượt mà cho kế toán, văn phòng, học tập và làm việc từ xa.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP27', 'assets/image/laptop/dell_inspiron14.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP27', 'Tiêu chuẩn (i5 / 16GB / 512GB)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP27', 'Nâng cấp SSD 1TB (+950.000₫)', 950000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP27', 'Tặng Balo Dell Essential + Chuột không dây', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP27', 'Giảm thêm 300.000₫ cho Sinh viên', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP27', 'Vi xử lý (CPU)', 'Intel Core i5-1334U (10 nhân 12 luồng, up to 4.6GHz)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP27', 'RAM', '16GB DDR5 4400MHz', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP27', 'Ổ cứng', '512GB M.2 PCIe NVMe SSD', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP27', 'Màn hình', '14 inch FHD+ (1920x1200) Anti-Glare ComfortView', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP27', 'Pin & Trọng lượng', '54Wh ExpressCharge • 1.54 kg', 4);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP27', 'cpu-intel');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP28', 'TZ-2026-YOGA-7I-AI', 'Laptop Lenovo Yoga Slim 7i Aura Edition AI (Ultra 7 258V / 32GB / 1TB)', 'Lenovo', 'laptop', 'laptop-ai', 'hot', 0, 35990000, 39990000, 31500000, 9, 'Core Ultra 7 258V • NPU 47 TOPS • 32GB • 1TB • 2.8K PureSight', 0, '<p><strong>Lenovo Yoga Slim 7i Aura Edition</strong> đạt chuẩn Copilot+ PC với NPU 47 TOPS xử lý AI cục bộ siêu nhanh và thời lượng pin cả ngày làm việc.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP28', 'assets/image/laptop/yoga_slim7i_ai.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP28', 'Ultra 7 258V / 32GB / 1TB SSD', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP28', 'Tặng Chuột Lenovo Yoga Pro Wireless', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP28', 'Tặng Túi da chống sốc cao cấp', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP28', 'Bảo hành Premium Care 24 tháng', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP28', 'Vi xử lý (CPU)', 'Intel Core Ultra 7 258V (Lunar Lake, NPU 47 TOPS Copilot+ PC)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP28', 'RAM', '32GB LPDDR5x 8533MT/s tích hợp on-package', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP28', 'Ổ cứng', '1TB SSD M.2 PCIe 4.0', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP28', 'Màn hình', '15.3 inch 2.8K (2880x1800) 120Hz, 500 nits, 100% DCI-P3', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP28', 'Pin & Trọng lượng', '70Wh dùng tới 18 giờ • 1.46 kg', 4);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP28', 'cpu-intel');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP29', 'TZ-2026-SWIFT-AI14', 'Laptop Acer Swift Go 14 AI OLED (Ryzen AI 9 365 / 32GB / 1TB)', 'Acer', 'laptop', 'laptop-ai', 'new', 0, 28990000, 32490000, 25200000, 11, 'Ryzen AI 9 365 • NPU 50 TOPS • 32GB • 1TB • 2.8K OLED 90Hz', 0, '<p><strong>Acer Swift Go 14 AI OLED</strong> trang bị AMD Ryzen AI 300 Series 50 TOPS mạnh mẽ, màn hình OLED 2.8K rực rỡ cho sáng tạo nội dung và văn phòng AI.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP29', 'assets/image/laptop/acer_swift_ai14.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP29', 'Ryzen AI 9 / 32GB / 1TB OLED', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP29', 'Tặng Balo Acer Urban + Chuột không dây', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP29', 'Bảo hành VIP 3S1 chính hãng 24 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP29', 'Vi xử lý (CPU)', 'AMD Ryzen AI 9 365 (10 nhân 20 luồng, XDNA2 NPU 50 TOPS)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP29', 'Card đồ họa (GPU)', 'AMD Radeon 880M RDNA 3.5', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP29', 'RAM', '32GB LPDDR5X', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP29', 'Ổ cứng', '1TB PCIe Gen4 NVMe SSD', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP29', 'Màn hình', '14 inch 2.8K OLED 90Hz, 100% DCI-P3, DisplayHDR True Black 500', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP29', 'Trọng lượng', '1.32 kg siêu mỏng nhẹ', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP29', 'cpu-amd');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP30', 'TZ-2026-TUFA15-4060', 'Laptop Gaming ASUS TUF Gaming A15 (Ryzen 7 8845HS / RTX 4060 / 16GB)', 'ASUS', 'laptop', 'laptop-gaming', 'hot', 1, 27990000, 31990000, 24200000, 13, 'Ryzen 7 8845HS • RTX 4060 8GB 140W • 16GB DDR5 • 144Hz 100% sRGB', 0, '<p><strong>ASUS TUF Gaming A15</strong> nổi tiếng với pin khủng 90Wh, RTX 4060 full công suất 140W và màn hình chuẩn màu 100% sRGB chiến mượt mọi game eSports/AAA.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP30', 'assets/image/laptop/asus_tuf_a15.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP30', 'Tiêu chuẩn (16GB / 512GB SSD)', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP30', 'Nâng cấp 32GB RAM / 1TB SSD (+2.100.000₫)', 2100000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP30', 'Tặng Balo ASUS TUF Gaming', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP30', 'Tặng Chuột ASUS TUF M3 Gen II', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP30', 'Miễn phí vệ sinh & tra keo tản nhiệt định kỳ', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP30', 'Vi xử lý (CPU)', 'AMD Ryzen 7 8845HS (8 nhân 16 luồng, AI NPU, up to 5.1GHz)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP30', 'Card đồ họa (GPU)', 'NVIDIA GeForce RTX 4060 8GB GDDR6 (140W MUX Switch)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP30', 'RAM', '16GB DDR5 5600MHz (2 khe nâng cấp tối đa 64GB)', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP30', 'Ổ cứng', '512GB SSD M.2 PCIe 4.0 (Còn trống 1 khe M.2)', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP30', 'Màn hình', '15.6 inch FHD IPS 144Hz, 100% sRGB, G-Sync', 4);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP30', 'Pin & Độ bền', '90WHrs • Chuẩn bền quân đội MIL-STD-810H', 5);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP30', 'cpu-amd');
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP30', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP31', 'TZ-2026-CPU-14900K', 'CPU Intel Core i9-14900K (24 Nhân 32 Luồng / Up to 6.0GHz / LGA 1700)', 'Intel', 'linh-kien', 'lk-cpu', 'hot', 0, 14490000, 16290000, 12600000, 10, '24 Nhân (8P+16E) • 32 Luồng • Turbo 6.0GHz • LGA 1700', 0, '<p><strong>Intel Core i9-14900K</strong> đạt xung nhịp đơn nhân tới 6.0GHz cho PC Gaming cao cấp, dựng phim Premiere và render đa luồng.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP31', 'assets/image/linh-kien/cpu_i9_14900k.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP31', 'Full Box Chính Hãng (No Fan)', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP31', 'Tặng keo tản nhiệt Arctic MX-6 chính hãng', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP31', 'Bảo hành Intel 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP31', 'Số nhân / luồng', '24 nhân (8 P-core + 16 E-core) / 32 luồng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP31', 'Xung nhịp tối đa', '6.0 GHz (Thermal Velocity Boost)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP31', 'Bộ nhớ đệm', '36MB L3 Cache', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP31', 'Socket', 'LGA 1700 (Z790 / B760)', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP31', 'Đồ họa tích hợp', 'Intel UHD Graphics 770', 4);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP31', 'cpu-intel');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP32', 'TZ-2026-CPU-14600K', 'CPU Intel Core i5-14600K (14 Nhân 20 Luồng / Up to 5.3GHz / LGA 1700)', 'Intel', 'linh-kien', 'lk-cpu', 'sale', 1, 7890000, 8990000, 6750000, 22, '14 Nhân (6P+8E) • 20 Luồng • Turbo 5.3GHz • LGA 1700', 0, '<p><strong>Intel Core i5-14600K</strong> là CPU tầm trung quốc dân cân đẹp RTX 4070 / RTX 4070 Ti Super mà vẫn giữ nhiệt độ dễ kiểm soát.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP32', 'assets/image/linh-kien/cpu_i5_14600k.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP32', 'Full Box Chính Hãng', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP32', 'Miễn phí lắp đặt & tra keo tản nhiệt tại T-ZONE', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP32', 'Bảo hành Intel 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP32', 'Số nhân / luồng', '14 nhân (6 P-core + 8 E-core) / 20 luồng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP32', 'Xung nhịp Turbo', 'Tối đa 5.3 GHz', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP32', 'Bộ nhớ đệm', '24MB L3 Cache', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP32', 'RAM hỗ trợ', 'DDR4 3200MHz & DDR5 5600MHz', 3);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP32', 'cpu-intel');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP33', 'TZ-2026-CPU-9800X3D', 'CPU AMD Ryzen 7 9800X3D (8 Nhân 16 Luồng / 104MB Cache / AM5)', 'AMD', 'linh-kien', 'lk-cpu', 'hot', 0, 12990000, 14290000, 11200000, 8, '8 Nhân 16 Luồng • 3D V-Cache Gen 2 104MB • Socket AM5', 0, '<p><strong>AMD Ryzen 7 9800X3D</strong> dẫn đầu hiệu năng chơi game thế giới nhờ công nghệ 3D V-Cache thế hệ mới đặt dưới CCD giúp mát mẻ và boost cao hơn.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP33', 'assets/image/linh-kien/cpu_r7_9800x3d.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP33', 'Full Box Chính Hãng AM5', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP33', 'Tặng keo tản nhiệt Thermal Grizzly', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP33', 'Bảo hành chính hãng AMD 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP33', 'Kiến trúc', 'AMD Zen 5 • 3D V-Cache thế hệ 2', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP33', 'Số nhân / luồng', '8 nhân / 16 luồng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP33', 'Xung nhịp', '4.7 GHz Base / 5.2 GHz Boost', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP33', 'Tổng bộ nhớ đệm', '104MB (L2 + L3 3D V-Cache)', 3);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP33', 'Socket', 'AM5 (X870 / B650)', 4);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP33', 'cpu-amd');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP34', 'TZ-2026-CPU-9950X', 'CPU AMD Ryzen 9 9950X (16 Nhân 32 Luồng / Up to 5.7GHz / AM5)', 'AMD', 'linh-kien', 'lk-cpu', 'new', 0, 16490000, 18490000, 14400000, 7, '16 Nhân 32 Luồng • Zen 5 • Boost 5.7GHz • 80MB Cache', 0, '<p><strong>AMD Ryzen 9 9950X</strong> là quái vật xử lý đa nhiệm, biên dịch code, Unreal Engine 5 và render video 8K chuyên nghiệp.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP34', 'assets/image/linh-kien/cpu_r9_9950x.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP34', 'Full Box Chính Hãng AM5', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP34', 'Miễn phí cập nhật BIOS AM5 & lắp đặt', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP34', 'Bảo hành chính hãng AMD 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP34', 'Số nhân / luồng', '16 nhân / 32 luồng (Kiến trúc Zen 5 4nm)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP34', 'Xung nhịp Boost', 'Lên tới 5.7 GHz', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP34', 'Bộ nhớ đệm', '80MB Total Cache', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP34', 'Socket', 'AM5 • Hỗ trợ DDR5 & PCIe 5.0', 3);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP34', 'cpu-amd');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP35', 'TZ-2026-CPU-7600X', 'CPU AMD Ryzen 5 7600X (6 Nhân 12 Luồng / Up to 5.3GHz / AM5)', 'AMD', 'linh-kien', 'lk-cpu', 'sale', 1, 5290000, 6190000, 4500000, 25, '6 Nhân 12 Luồng • Boost 5.3GHz • PCIe 5.0 • Socket AM5', 0, '<p><strong>AMD Ryzen 5 7600X</strong> giúp bạn tiếp cận nền tảng AM5 DDR5 với chi phí hợp lý và hiệu năng gaming cực tốt cùng RTX 4060/4070.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP35', 'assets/image/linh-kien/cpu_r5_7600x.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP35', 'Full Box Chính Hãng AM5', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP35', 'Miễn phí lắp đặt cùng combo Mainboard B650', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP35', 'Bảo hành chính hãng 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP35', 'Số nhân / luồng', '6 nhân / 12 luồng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP35', 'Xung nhịp', '4.7 GHz Base / 5.3 GHz Boost', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP35', 'Bộ nhớ đệm', '38MB Cache', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP35', 'Socket', 'AM5 • Hỗ trợ DDR5', 3);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP35', 'cpu-amd');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP36', 'TZ-2026-MAIN-B760M', 'Mainboard MSI MAG B760M MORTAR WIFI II (DDR5 / LGA 1700)', 'MSI', 'linh-kien', 'lk-main', 'hot', 0, 4690000, 5290000, 3950000, 16, 'Micro-ATX LGA 1700 • DDR5 • 3x M.2 • WiFi 6E • 12+1+1 VRM', 0, '<p><strong>MSI MAG B760M MORTAR WIFI II</strong> sở hữu VRM 75A mạnh mẽ kéo mượt Core i5/i7 dòng K trong form Micro-ATX gọn gàng.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP36', 'assets/image/linh-kien/main_msi_b760m.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP36', 'M-ATX Chính hãng MSI', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP36', 'Miễn phí cập nhật BIOS mới nhất', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP36', 'Bảo hành chính hãng MSI 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP36', 'Socket & Chipset', 'Intel LGA 1700 • Chipset B760 (Micro-ATX)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP36', 'RAM hỗ trợ', '4x DDR5 tới 256GB (7800+ MT/s OC)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP36', 'Lưu trữ', '3x Khe M.2 PCIe 4.0 x4', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP36', 'Kết nối mạng', 'Wi-Fi 6E + Realtek 2.5G LAN', 3);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP36', 'mainboard');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP37', 'TZ-2026-MAIN-Z790AE', 'Mainboard Gigabyte Z790 AORUS ELITE AX (DDR5 / LGA 1700)', 'Gigabyte', 'linh-kien', 'lk-main', 'new', 0, 6990000, 7890000, 5900000, 11, 'ATX LGA 1700 • DDR5 • 4x M.2 • 16+1+2 VRM 70A • WiFi 6E', 0, '<p><strong>Gigabyte Z790 AORUS ELITE AX</strong> cân bằng hoàn hảo giữa thiết kế tản nhiệt nguyên khối cỡ lớn và khả năng cấp nguồn bền bỉ cho i7/i9.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP37', 'assets/image/linh-kien/main_giga_z790.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP37', 'ATX Chính hãng Gigabyte', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP37', 'Bảo hành chính hãng 36 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP37', 'Socket & Chipset', 'Intel LGA 1700 • Z790 ATX', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP37', 'Cấp nguồn', 'Twin 16+1+2 Phases 70A Smart Power Stage', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP37', 'Lưu trữ', '4x M.2 PCIe 4.0 x4 có tản nhiệt Thermal Guard III', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP37', 'Tiện ích', 'PCIe EZ-Latch & M.2 EZ-Latch Plus tháo lắp không cần ốc', 3);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP37', 'mainboard');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP38', 'TZ-2026-MAIN-B650M', 'Mainboard ASUS TUF GAMING B650M-PLUS WIFI (AM5 / DDR5)', 'ASUS', 'linh-kien', 'lk-main', 'sale', 1, 5290000, 5990000, 4450000, 15, 'Micro-ATX AM5 • DDR5 • PCIe 5.0 M.2 • WiFi 6 • 12+2 VRM', 0, '<p><strong>ASUS TUF GAMING B650M-PLUS WIFI</strong> sẵn sàng cho cả Ryzen 7000 lẫn Ryzen 9000X3D với linh kiện chuẩn quân đội cực kỳ ổn định.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP38', 'assets/image/linh-kien/main_asus_b650m.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP38', 'M-ATX AM5 Chính hãng', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP38', 'Hỗ trợ flash BIOS hỗ trợ Ryzen 9000 miễn phí', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP38', 'Bảo hành 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP38', 'Socket & Chipset', 'AMD AM5 • Chipset B650 Micro-ATX', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP38', 'RAM hỗ trợ', '4x DDR5 EXPO tối đa 192GB', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP38', 'Khe M.2', '1x PCIe 5.0 M.2 + 1x PCIe 4.0 M.2', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP38', 'Mạng', 'Wi-Fi 6 + LAN 2.5Gb TUF LANGuard', 3);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP38', 'mainboard');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP39', 'TZ-2026-MAIN-X870E', 'Mainboard MSI MPG X870E CARBON WIFI (AM5 / PCIe 5.0 / WiFi 7)', 'MSI', 'linh-kien', 'lk-main', 'new', 0, 12490000, 13990000, 10600000, 6, 'ATX AM5 Flagship • 18+2+1 VRM 110A • WiFi 7 • 2x USB4 40Gbps', 0, '<p><strong>MSI MPG X870E CARBON WIFI</strong> là bo mạch chủ đầu bảng cho Ryzen 9 9950X và 9800X3D với khả năng mở rộng chuẩn PCIe 5.0 và Wi-Fi 7.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP39', 'assets/image/linh-kien/main_msi_x870e.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP39', 'ATX Flagship AM5', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP39', 'Tặng USB Driver + Bộ sticker MSI Gaming', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP39', 'Bảo hành 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP39', 'Socket & Chipset', 'AMD AM5 • Chipset X870E ATX', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP39', 'Cấp nguồn', '18+2+1 Duet Rail Power 110A Smart Power Stage', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP39', 'Khe mở rộng', '2x PCIe 5.0 x16 • 4x M.2 (2 khe Gen5)', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP39', 'Kết nối cao cấp', 'Wi-Fi 7 320MHz • LAN 5G + 2.5G • 2x USB4 40Gbps', 3);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP39', 'mainboard');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP40', 'TZ-2026-MAIN-B760MD4', 'Mainboard Gigabyte B760M GAMING PLUS WIFI DDR4 (LGA 1700)', 'Gigabyte', 'linh-kien', 'lk-main', 'sale', 0, 3390000, 3890000, 2850000, 20, 'Micro-ATX LGA 1700 • Hỗ trợ DDR4 Tiết Kiệm • 2x M.2 • WiFi', 0, '<p><strong>Gigabyte B760M GAMING PLUS WIFI DDR4</strong> tối ưu chi phí build PC tầm trung tận dụng RAM DDR4 mà vẫn đủ Wi-Fi và 2 khe SSD Gen4.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP40', 'assets/image/linh-kien/main_giga_b760d4.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP40', 'B760M DDR4 WiFi', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP40', 'Bảo hành chính hãng 36 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP40', 'Socket & Chipset', 'Intel LGA 1700 • Chipset B760 Micro-ATX', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP40', 'RAM hỗ trợ', '4x DDR4 lên tới 128GB (5333MHz OC)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP40', 'Lưu trữ', '2x M.2 PCIe 4.0 x4', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP40', 'Kết nối', 'Wi-Fi Dual-Band + GbE LAN', 3);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP40', 'mainboard');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP41', 'TZ-2026-RAM-TZ5N32', 'RAM G.SKILL Trident Z5 Neo RGB 32GB (2x16GB) DDR5 6000MHz EXPO', 'G.Skill', 'linh-kien', 'lk-ram', 'hot', 0, 3690000, 4190000, 3050000, 18, '32GB (2x16GB) DDR5 • 6000MHz CL30 • AMD EXPO & XMP', 0, '<p><strong>G.SKILL Trident Z5 Neo RGB</strong> đạt chuẩn độ trễ thấp CL30 chuyên trị cấu hình AMD Ryzen 7000/9000 với dải LED RGB mượt mà.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP41', 'assets/image/linh-kien/ram_trident_z5.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP41', 'Kit 32GB (2x16GB) 6000MHz CL30 Đen', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP41', 'Kit 64GB (2x32GB) 6000MHz CL30 (+3.400.000₫)', 3400000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP41', 'Hỗ trợ lắp đặt & bật EXPO trên BIOS', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP41', 'Bảo hành 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP41', 'Dung lượng', '32GB (2 x 16GB)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP41', 'Bus & Timing', 'DDR5-6000 • CL30-38-38-96 • 1.35V', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP41', 'Công nghệ ép xung', 'AMD EXPO Ready', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP41', 'ram');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP42', 'TZ-2026-RAM-KFB16D4', 'RAM Kingston FURY Beast 16GB (2x8GB) DDR4 3200MHz CL16', 'Kingston', 'linh-kien', 'lk-ram', 'sale', 1, 1190000, 1450000, 920000, 40, '16GB (2x8GB) DDR4 • Bus 3200MHz CL16 • Tản Nhiệt Thép Đen', 0, '<p><strong>Kingston FURY Beast DDR4 16GB</strong> mang đến sự ổn định tuyệt đối cho PC văn phòng và PC gaming DDR4 tầm trung.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP42', 'assets/image/linh-kien/ram_kingston_d4.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP42', 'Kit 16GB (2x8GB) 3200MHz', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP42', 'Kit 32GB (2x16GB) 3200MHz (+990.000₫)', 990000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP42', 'Bảo hành chính hãng 36 tháng 1 đổi 1', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP42', 'Dung lượng', '16GB (2 x 8GB Dual Channel)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP42', 'Chuẩn & Tốc độ', 'DDR4 3200MT/s CL16', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP42', 'Tương thích', 'Tất cả Mainboard DDR4 Intel / AMD', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP42', 'ram');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP43', 'TZ-2026-RAM-DOM64', 'RAM Corsair Dominator Titanium RGB 64GB (2x32GB) DDR5 6400MHz', 'Corsair', 'linh-kien', 'lk-ram', 'new', 0, 7990000, 8890000, 6700000, 8, '64GB (2x32GB) DDR5 • 6400MHz CL32 • Top Bar Thay Thế • DHX Cooling', 0, '<p><strong>Corsair Dominator Titanium 64GB</strong> đáp ứng khắt khe nhu cầu dựng video 4K/8K, chạy mô hình AI và máy ảo nặng.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP43', 'assets/image/linh-kien/ram_dominator_64.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP43', 'Kit 64GB (2x32GB) Đen XMP', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP43', 'Miễn phí lắp đặt & kiểm tra XMP', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP43', 'Bảo hành chính hãng Corsair 60 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP43', 'Dung lượng', '64GB (2 x 32GB)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP43', 'Chuẩn & Tốc độ', 'DDR5 6400MHz CL32', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP43', 'Tản nhiệt', 'Nhôm rèn DHX Cooling + 11 đèn Capellix RGB', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP43', 'ram');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP44', 'TZ-2026-RAM-KFBR32D5', 'RAM Kingston FURY Beast RGB 32GB (2x16GB) DDR5 5600MHz', 'Kingston', 'linh-kien', 'lk-ram', 'sale', 0, 3190000, 3590000, 2600000, 24, '32GB (2x16GB) DDR5 • 5600MHz CL36 • Infrared Sync RGB', 0, '<p><strong>Kingston FURY Beast RGB DDR5 32GB</strong> là lựa chọn nâng cấp DDR5 có mức giá dễ tiếp cận và tương thích rộng rãi nhiều bo mạch chủ.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP44', 'assets/image/linh-kien/ram_fury_d5.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP44', 'Kit 32GB (2x16GB) 5600MHz RGB', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP44', 'Bảo hành chính hãng 36 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP44', 'Dung lượng', '32GB (2 x 16GB)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP44', 'Tốc độ', 'DDR5 5600MT/s CL36', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP44', 'Công nghệ', 'Kingston Infrared Sync giữ ánh sáng RGB đồng nhất', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP44', 'ram');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP45', 'TZ-2026-RAM-RJW32', 'RAM G.SKILL Ripjaws S5 32GB (2x16GB) DDR5 6000MHz XMP Đen', 'G.Skill', 'linh-kien', 'lk-ram', 'new', 0, 3090000, 3490000, 2520000, 22, '32GB (2x16GB) DDR5 • 6000MHz CL32 • Low-Profile 33mm Không Cấn Tản', 0, '<p><strong>G.SKILL Ripjaws S5 32GB</strong> có thiết kế thấp 33mm không LED RGB cực gọn, lắp vừa mọi tản nhiệt khí Dual-Tower và case nhỏ.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP45', 'assets/image/linh-kien/ram_ripjaws_s5.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP45', 'Kit 32GB (2x16GB) 6000MHz Đen', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP45', 'Bảo hành chính hãng 36 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP45', 'Dung lượng', '32GB (2 x 16GB)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP45', 'Chiều cao tản nhiệt', 'Chỉ 33mm (Không cấn tản nhiệt khí tháp đôi lớn)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP45', 'Tốc độ', 'DDR5 6000MHz CL32 Intel XMP 3.0', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP45', 'ram');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP46', 'TZ-2026-VGA-4080S', 'Card Màn Hình ASUS ROG STRIX GeForce RTX 4080 SUPER 16GB OC', 'ASUS', 'linh-kien', 'lk-vga', 'hot', 0, 33990000, 36990000, 29500000, 6, '16GB GDDR6X • 10240 CUDA • DLSS 3.5 • Tản Axial-tech 3.5 Slot', 0, '<p><strong>ASUS ROG STRIX RTX 4080 SUPER</strong> sở hữu buồng hơi Vapor Chamber và 3 quạt Axial-tech cực mát để chiến game 4K và huấn luyện AI 16GB VRAM.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP46', 'assets/image/linh-kien/vga_rog_4080s.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP46', 'ROG STRIX 16GB OC Edition', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP46', 'Tặng Giá đỡ VGA ROG Wingwall', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP46', 'Tặng dây nguồn 12VHPWR', 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP46', 'Bảo hành 36 tháng', 2);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP46', 'GPU & VRAM', 'RTX 4080 SUPER • 16GB GDDR6X 256-bit', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP46', 'Nhân CUDA', '10240 nhân • 836 AI TOPS', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP46', 'Nguồn khuyến nghị', '850W ATX 3.0', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP46', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP47', 'TZ-2026-VGA-4060', 'Card Màn Hình Gigabyte GeForce RTX 4060 EAGLE OC 8GB', 'Gigabyte', 'linh-kien', 'lk-vga', 'sale', 1, 8490000, 9490000, 7200000, 20, '8GB GDDR6 • DLSS 3 Frame Gen • 3 Fan WINDFORCE • TDP 115W', 0, '<p><strong>Gigabyte RTX 4060 EAGLE OC</strong> cực kỳ tiết kiệm điện, mát mẻ với 3 quạt WINDFORCE và chiến mượt game Full HD max setting.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP47', 'assets/image/linh-kien/vga_rtx4060.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP47', '8GB GDDR6 OC 3 Fan', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP47', 'Bảo hành chính hãng Gigabyte 36 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP47', 'GPU & VRAM', 'GeForce RTX 4060 • 8GB GDDR6 128-bit', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP47', 'Công nghệ', 'DLSS 3 Frame Generation & AV1 Encoder', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP47', 'Nguồn khuyến nghị', '450W–550W (1 đầu 8-pin)', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP47', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP48', 'TZ-2026-VGA-4060TI', 'Card Màn Hình ASUS DUAL GeForce RTX 4060 Ti OC 8GB', 'ASUS', 'linh-kien', 'lk-vga', 'new', 0, 11490000, 12790000, 9800000, 14, '8GB GDDR6 • 4352 CUDA • 2 Fan Axial-tech Gọn Case mATX', 0, '<p><strong>ASUS DUAL RTX 4060 Ti OC</strong> nổi bật ở độ ồn thấp, quạt ngừng quay dưới 50°C và hiệu năng vững vàng ở độ phân giải 1080p/2K.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP48', 'assets/image/linh-kien/vga_rtx4060ti.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP48', 'ASUS DUAL 8GB OC', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP48', 'Bảo hành chính hãng ASUS 36 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP48', 'GPU & VRAM', 'RTX 4060 Ti • 8GB GDDR6', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP48', 'Kích thước', '227mm gọn gàng lắp vừa mọi case Mini/mATX', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP48', 'Nguồn khuyến nghị', '650W', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP48', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP49', 'TZ-2026-VGA-4070TIS', 'Card Màn Hình Gigabyte GeForce RTX 4070 Ti SUPER GAMING OC 16GB', 'Gigabyte', 'linh-kien', 'lk-vga', 'hot', 0, 24990000, 27490000, 21600000, 8, '16GB GDDR6X 256-bit • 8448 CUDA • Ray Tracing & AI 16GB VRAM', 0, '<p><strong>RTX 4070 Ti SUPER 16GB</strong> là nâng cấp đáng giá với VRAM 16GB 256-bit giúp dựng phim 4K và chạy Stable Diffusion/LLM cục bộ mượt mà.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP49', 'assets/image/linh-kien/vga_4070tis.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP49', 'GAMING OC 16GB GDDR6X', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP49', 'Tặng giá đỡ VGA chống xệ', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP49', 'Bảo hành chính hãng 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP49', 'GPU & VRAM', 'RTX 4070 Ti SUPER • 16GB GDDR6X 256-bit', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP49', 'Nhân CUDA', '8448 nhân', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP49', 'Nguồn khuyến nghị', '750W ATX 3.0', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP49', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP50', 'TZ-2026-VGA-4090', 'Card Màn Hình MSI GeForce RTX 4090 SUPRIM X 24GB GDDR6X', 'MSI', 'linh-kien', 'lk-vga', 'hot', 0, 52990000, 56990000, 46500000, 4, '24GB GDDR6X 384-bit • 16384 CUDA • Flagship Tối Thượng 4K & AI', 0, '<p><strong>MSI RTX 4090 SUPRIM X 24GB</strong> đại diện cho sức mạnh GPU đỉnh cao phục vụ AI Training, 3D Octane/Blender và Gaming 4K Ultra.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP50', 'assets/image/linh-kien/vga_rtx4090.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP50', 'SUPRIM X 24GB Flagship', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP50', 'Tặng Giá đỡ VGA nhôm MSI SUPRIM + Mousepad chính hãng', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP50', 'Bảo hành 36 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP50', 'GPU & VRAM', 'GeForce RTX 4090 • 24GB GDDR6X 384-bit', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP50', 'Nhân CUDA', '16384 nhân • 1321 AI TOPS', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP50', 'Nguồn khuyến nghị', '1000W ATX 3.0 trở lên', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP50', 'gpu-rtx');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP51', 'TZ-2026-SSD-SN850X1T', 'Ổ Cứng SSD WD Black SN850X 1TB M.2 PCIe 4.0 NVMe', 'WD', 'linh-kien', 'lk-ssd', 'hot', 0, 2690000, 3190000, 2180000, 26, '1TB PCIe 4.0 NVMe • Đọc 7300MB/s • Ghi 6300MB/s • Game Mode 2.0', 0, '<p><strong>WD Black SN850X 1TB</strong> giảm tối đa thời gian load màn chơi với tính năng Predictive Loading chuyên cho PC Gaming cao cấp.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP51', 'assets/image/linh-kien/ssd_sn850x.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP51', '1TB M.2 PCIe 4.0', 0, 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP51', '2TB M.2 PCIe 4.0 (+1.850.000₫)', 1850000, 1);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP51', 'Miễn phí gắn & cài Windows khi build PC', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP51', 'Bảo hành chính hãng 60 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP51', 'Dung lượng & Chuẩn', '1TB M.2 2280 • PCIe Gen 4.0 x4', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP51', 'Tốc độ Đọc / Ghi', '7.300 MB/s / 6.300 MB/s', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP51', 'Độ bền (TBW)', '600 TBW', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP51', 'ssd');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP52', 'TZ-2026-SSD-KC3000-1T', 'Ổ Cứng SSD Kingston KC3000 1TB M.2 PCIe 4.0 NVMe (7000MB/s)', 'Kingston', 'linh-kien', 'lk-ssd', 'sale', 1, 2490000, 2890000, 2020000, 30, '1TB PCIe 4.0 • Đọc 7000MB/s • Ghi 6000MB/s • Tản Nhiệt Nhôm Graphene', 0, '<p><strong>Kingston KC3000 1TB</strong> được trang bị sẵn lớp tản nhiệt nhôm Graphene siêu mỏng, vừa gắn PC vừa nâng cấp hoàn hảo cho Laptop Gaming.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP52', 'assets/image/linh-kien/ssd_kc3000.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP52', '1TB PCIe 4.0 x4', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP52', 'Bảo hành chính hãng 60 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP52', 'Dung lượng', '1TB M.2 2280', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP52', 'Tốc độ Đọc / Ghi', '7.000 MB/s / 6.000 MB/s', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP52', 'Độ bền', '800 TBW • Kèm tản nhiệt nhôm Graphene lắp vừa cả Laptop', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP52', 'ssd');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP53', 'TZ-2026-SSD-980PRO1T', 'Ổ Cứng SSD Samsung 980 PRO 1TB M.2 PCIe 4.0 NVMe', 'Samsung', 'linh-kien', 'lk-ssd', 'new', 0, 2590000, 2990000, 2100000, 28, '1TB PCIe 4.0 • Đọc 7000MB/s • Ghi 5000MB/s • Controller Samsung Elpis', 0, '<p><strong>Samsung 980 PRO 1TB</strong> là dòng SSD cao cấp nổi tiếng về độ bền và tốc độ duy trì ổn định cho Workstation & Gaming.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP53', 'assets/image/linh-kien/ssd_980pro.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP53', '1TB PCIe 4.0 NVMe', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP53', 'Bảo hành chính hãng Samsung 60 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP53', 'Dung lượng', '1TB M.2 2280', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP53', 'Tốc độ Đọc / Ghi', '7.000 MB/s / 5.000 MB/s', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP53', 'Độ bền', '600 TBW • Quản lý qua Samsung Magician', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP53', 'ssd');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP54', 'TZ-2026-SSD-NV3-1T', 'Ổ Cứng SSD Kingston NV3 1TB M.2 PCIe 4.0 NVMe (6000MB/s)', 'Kingston', 'linh-kien', 'lk-ssd', 'sale', 0, 1790000, 2150000, 1450000, 45, '1TB PCIe 4.0 • Đọc 6000MB/s • Ghi 4000MB/s • P/P Tối Ưu', 0, '<p><strong>Kingston NV3 1TB</strong> nâng tốc độ đọc lên 6000MB/s với mức giá siêu tiết kiệm cho mọi dàn PC Gaming và Laptop văn phòng.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP54', 'assets/image/linh-kien/ssd_nv3.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP54', '1TB PCIe 4.0', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP54', 'Bảo hành chính hãng 36 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP54', 'Dung lượng', '1TB M.2 2280', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP54', 'Giao tiếp', 'PCIe 4.0 x4 NVMe', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP54', 'Tốc độ Đọc / Ghi', '6.000 MB/s / 4.000 MB/s', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP54', 'ssd');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP55', 'TZ-2026-SSD-SN770-2T', 'Ổ Cứng SSD WD Black SN770 2TB M.2 PCIe 4.0 NVMe', 'WD', 'linh-kien', 'lk-ssd', 'new', 0, 3690000, 4290000, 3050000, 18, '2TB PCIe 4.0 NVMe • Đọc 5150MB/s • Ghi 4850MB/s • Lưu Game Thoải Mái', 0, '<p><strong>WD Black SN770 2TB</strong> giải quyết bài toán thiếu dung lượng cài game AAA hàng trăm GB và lưu project video lớn với giá cực hợp lý.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP55', 'assets/image/linh-kien/ssd_sn770_2t.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP55', '2TB PCIe 4.0', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP55', 'Bảo hành chính hãng WD 60 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP55', 'Dung lượng', '2TB M.2 2280', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP55', 'Tốc độ Đọc / Ghi', '5.150 MB/s / 4.850 MB/s', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP55', 'Độ bền', '1.200 TBW', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP55', 'ssd');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP56', 'TZ-2026-PSU-ROG1000', 'Nguồn Máy Tính ASUS ROG STRIX 1000W Gold Aura Edition ATX 3.0', 'ASUS', 'linh-kien', 'lk-psu', 'hot', 0, 5490000, 6290000, 4650000, 9, '1000W • 80 Plus Gold • ATX 3.0 • PCIe 5.0 • Vỏ Nhôm Aura Sync', 0, '<p><strong>ASUS ROG STRIX 1000W Aura Edition</strong> dùng vỏ nhôm làm bộ tản nhiệt cỡ lớn giúp kéo mượt RTX 4090 / 4080 Super cực kỳ êm ái.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP56', 'assets/image/linh-kien/psu_rog1000.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP56', 'ROG STRIX 1000W Aura Edition', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP56', 'Tặng dây 12VHPWR 600W zin', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP56', 'Bảo hành chính hãng 120 tháng (10 năm)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP56', 'Công suất', '1000W • 80 PLUS Gold', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP56', 'Chuẩn', 'ATX 3.0 • Full Modular • Cáp bọc dù mềm', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP56', 'Quạt', '135mm Axial-tech Zero dB • Hỗ trợ Aura Sync RGB', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP56', 'psu');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP57', 'TZ-2026-PSU-A750GL', 'Nguồn Máy Tính MSI MAG A750GL PCIE5 750W 80 Plus Gold Full Modular', 'MSI', 'linh-kien', 'lk-psu', 'sale', 1, 2690000, 3090000, 2180000, 22, '750W • 80 Plus Gold • ATX 3.0 • Đầu Cắm Vàng Chống Lỏng 12VHPWR', 0, '<p><strong>MSI MAG A750GL PCIE5</strong> có đầu cắm nguồn GPU 16-pin tô màu vàng giúp người dùng dễ dàng nhận biết đã cắm chặt an toàn tuyệt đối.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP57', 'assets/image/linh-kien/psu_msi_a750gl.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP57', 'MSI A750GL 750W Gold', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP57', 'Bảo hành chính hãng MSI 84 tháng (7 năm)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP57', 'Công suất thực', '750W • 80 PLUS Gold', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP57', 'Chuẩn', 'ATX 3.0 PCIe 5.0 (Đầu cắm 12VHPWR màu vàng nhận biết gắn khít)', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP57', 'Kích thước', 'Gọn 140mm dễ đi dây mọi loại vỏ case', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP57', 'psu');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP58', 'TZ-2026-PSU-GX850', 'Nguồn Máy Tính Seasonic Focus GX-850 ATX 3.0 850W 80 Plus Gold', 'Seasonic', 'linh-kien', 'lk-psu', 'new', 0, 3590000, 3990000, 2950000, 14, '850W • 80 Plus Gold • Tụ Nhật 100% • ATX 3.0 • Bảo Hành 10 Năm', 0, '<p><strong>Seasonic Focus GX-850 ATX 3.0</strong> mang uy tín huyền thoại từ thương hiệu nguồn hàng đầu thế giới với điện áp siêu sạch và bảo hành 10 năm.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP58', 'assets/image/linh-kien/psu_seasonic_gx850.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP58', 'Focus GX-850 ATX 3.0', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP58', 'Bảo hành chính hãng 120 tháng (10 năm)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP58', 'Công suất', '850W • 80 PLUS Gold', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP58', 'Linh kiện', '100% Tụ điện Nhật Bản 105°C siêu bền', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP58', 'Quạt', '135mm FDB (Fluid Dynamic Bearing) Hybrid Silent Mode', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP58', 'psu');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP59', 'TZ-2026-PSU-MWE650', 'Nguồn Máy Tính Cooler Master MWE Gold 650 V2 650W 80 Plus Gold', 'Cooler Master', 'linh-kien', 'lk-psu', 'sale', 0, 1890000, 2190000, 1520000, 26, '650W • 80 Plus Gold • Full Modular • Tối Ưu Cho RTX 4060 / 4060 Ti', 0, '<p><strong>Cooler Master MWE Gold 650 V2</strong> đạt chuẩn hiệu suất 80 Plus Gold Full Modular với mức giá dễ chịu cho PC Gaming tầm trung.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP59', 'assets/image/linh-kien/psu_cm_650w.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP59', 'MWE 650W V2 Gold', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP59', 'Bảo hành chính hãng 60 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP59', 'Công suất', '650W • 80 PLUS Gold (>90%)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP59', 'Cáp nguồn', 'Full Modular dẹt đen mềm', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP59', 'Quạt', '120mm HDB êm ái', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP59', 'psu');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP60', 'TZ-2026-PSU-RM1000X', 'Nguồn Máy Tính Corsair RM1000x Shift 1000W 80 Plus Gold ATX 3.0', 'Corsair', 'linh-kien', 'lk-psu', 'new', 0, 4890000, 5490000, 4100000, 10, '1000W • 80 Plus Gold • Đầu Cắm Cạnh Bên Dễ Đi Dây • ATX 3.0', 0, '<p><strong>Corsair RM1000x Shift</strong> xoay toàn bộ cổng cắm Modular sang cạnh bên giúp tháo lắp nâng cấp dây nguồn chỉ trong vài giây không cần tháo PSU.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP60', 'assets/image/linh-kien/psu_rm1000x.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP60', 'RM1000x Shift Đen 1000W', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP60', 'Bảo hành chính hãng Corsair 120 tháng (10 năm)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP60', 'Công suất', '1000W • 80 PLUS Gold', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP60', 'Thiết kế độc quyền', 'Cổng Modular xoay sang hông phải giúp cắm/rút dây dễ dàng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP60', 'Linh kiện', '100% Tụ Nhật 105°C • Chuẩn ATX 3.0 PCIe 5.0', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP60', 'psu');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP61', 'TZ-2026-CASE-H6FLOW', 'Vỏ Case NZXT H6 Flow RGB Dual-Chamber Tempered Glass (Đen)', 'NZXT', 'linh-kien', 'lk-case', 'hot', 0, 3190000, 3590000, 2620000, 12, 'Bể Cá Góc Vát 2 Khoang • Kèm 3 Fan F120 RGB Core • Rad 360mm', 0, '<p><strong>NZXT H6 Flow RGB</strong> sở hữu thiết kế kính bể cá vát góc 45° độc đáo giúp thổi gió mát trực tiếp vào card đồ họa đồng thời khoe trọn bộ PC.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP61', 'assets/image/linh-kien/case_nzxt_h6.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP61', 'NZXT H6 Flow RGB (Đen)', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP61', 'Miễn phí lắp đặt & đi dây giấu cáp khi build PC', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP61', 'Bảo hành 24 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP61', 'Kiểu dáng', 'Mid-Tower Dual-Chamber kính cường lực không viền', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP61', 'Quạt đi kèm', '3x Quạt 120mm RGB lắp góc nghiêng thổi thẳng VGA', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP61', 'Tản nhiệt nước hỗ trợ', 'Trên nóc tối đa 360mm • GPU dài tới 365mm', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP61', 'case');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP62', 'TZ-2026-CASE-GT502', 'Vỏ Case ASUS TUF Gaming GT502 Horizon Dual-Chamber (Đen)', 'ASUS', 'linh-kien', 'lk-case', 'new', 0, 3890000, 4390000, 3200000, 9, 'Dual-Chamber Không Cột Kính • Gắn Tới 13 Fan • Hỗ Trợ 3 Rad 360mm', 0, '<p><strong>ASUS TUF GT502 Horizon</strong> bỏ hoàn toàn cột trụ góc giữa 2 mặt kính để khoe trọn 100% nội thất PC cao cấp với không gian đi dây cực rộng.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP62', 'assets/image/linh-kien/case_tuf_gt502.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP62', 'TUF GT502 Horizon (Đen)', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP62', 'Tặng kèm giá dựng dọc VGA + quai vải dù TUF', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP62', 'Bảo hành 24 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP62', 'Kiểu dáng', 'Dual-Chamber Panorama Không Trụ Góc', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP62', 'Khả năng làm mát', 'Hỗ trợ tới 13 quạt & tối đa 3 Radiator 360mm', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP62', 'Tiện ích', '2 quai xách chịu tải 30kg, kính tháo nhanh chỉ 1 nút bấm', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP62', 'case');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP63', 'TZ-2026-CASE-M100R', 'Vỏ Case MSI MAG PANO M100R PZ Bể Cá Kèm 4 Fan ARGB (Đen)', 'MSI', 'linh-kien', 'lk-case', 'sale', 1, 2290000, 2690000, 1820000, 19, 'mATX Bể Cá Kính 270° • Sẵn 4 Fan ARGB • Hỗ Trợ Main Giấu Dây PZ', 0, '<p><strong>MSI MAG PANO M100R PZ</strong> đã gắn sẵn 4 quạt ARGB kèm mạch điều khiển và kính 270° cực kỳ đẹp mắt trong tầm giá hơn 2 triệu.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP63', 'assets/image/linh-kien/case_msi_pano.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP63', 'MAG PANO M100R Đen (Kèm 4 Fan)', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP63', 'Bảo hành chính hãng MSI 24 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP63', 'Chuẩn Mainboard', 'Micro-ATX / Mini-ITX (Hỗ trợ Main giấu dây ngược Project Zero)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP63', 'Quạt đi kèm', '4x Fan 120mm ARGB (3 fan thổi đảo chiều + 1 fan sau) + Hub ARGB', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP63', 'Chiều dài VGA', 'Lên tới 390mm • Hỗ trợ tản nước 360mm trên nóc', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP63', 'case');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP64', 'TZ-2026-CASE-5000D', 'Vỏ Case Corsair 5000D Airflow Mid-Tower ATX Tempered Glass (Trắng)', 'Corsair', 'linh-kien', 'lk-case', 'new', 0, 3590000, 4090000, 2950000, 10, 'Full ATX Rộng Rãi • Màu Trắng Tinh Tế • Hỗ Trợ Tới 10 Quạt / Rad 360', 0, '<p><strong>Corsair 5000D Airflow White</strong> dành cho cấu hình Workstation hoặc PC Gaming Full Trắng cần nhiều không gian tản nhiệt nước AIO 360mm.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP64', 'assets/image/linh-kien/case_corsair_5000d.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP64', '5000D Airflow Trắng (Kèm 2 Fan)', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP64', 'Tặng bộ dây rút quản lý cáp Corsair', 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP64', 'Bảo hành chính hãng 24 tháng', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP64', 'Chuẩn kích thước', 'Mid-Tower Cỡ Lớn (Mini-ITX tới E-ATX)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP64', 'Khả năng lắp tản', 'Cùng lúc gắn được Radiator 360mm ở mặt trước, nóc và hông', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP64', 'VGA tối đa', '420mm (Lắp thoải mái RTX 4090)', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP64', 'case');
INSERT INTO `products` (`id`, `sku`, `name`, `brand`, `category_id`, `subcategory_id`, `badge`, `flash_sale`, `price`, `old_price`, `cost_price`, `stock`, `specs_summary`, `avatar_index`, `description`, `created_at`, `updated_at`) VALUES ('SP65', 'TZ-2026-CASE-TD500V2', 'Vỏ Case Cooler Master MasterBox TD500 Mesh V2 ARGB (Đen)', 'Cooler Master', 'linh-kien', 'lk-case', 'sale', 0, 2190000, 2590000, 1760000, 17, 'Mặt Lưới 3D Đa Giác • Kèm 3 Fan CF120 ARGB • USB-C Mặt Trước', 0, '<p><strong>Cooler Master TD500 Mesh V2</strong> gây ấn tượng với mặt trước lưới đa giác 3D tản gió tối đa và phần nóc tháo rời tiện lợi khi lắp tản nhiệt nước.</p>', '2026-01-01 08:00:00', '2026-01-01 08:00:00');
INSERT INTO `product_images` (`product_id`, `image_url`, `sort_order`) VALUES ('SP65', 'assets/image/linh-kien/case_cm_td500.svg', 0);
INSERT INTO `product_configs` (`product_id`, `label`, `extra_price`, `sort_order`) VALUES ('SP65', 'TD500 Mesh V2 ARGB (Đen)', 0, 0);
INSERT INTO `product_gifts` (`product_id`, `gift_text`, `sort_order`) VALUES ('SP65', 'Bảo hành chính hãng Cooler Master 24 tháng', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP65', 'Chuẩn kích thước', 'Mid-Tower (Hỗ trợ Mini-ITX, mATX, ATX, E-ATX)', 0);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP65', 'Quạt đi kèm', '3x Quạt 120mm CF120 ARGB + Controller', 1);
INSERT INTO `product_specs` (`product_id`, `spec_key`, `spec_value`, `sort_order`) VALUES ('SP65', 'Chiều dài GPU', 'Tối đa 410mm • Nóc tháo rời dễ lắp Rad 360mm', 2);
INSERT INTO `product_components` (`product_id`, `component_tag`) VALUES ('SP65', 'case');

INSERT INTO `vouchers` (`code`, `title`, `type`, `value`, `min_order`, `max_discount`, `is_active`) VALUES ('T-ZONE500', 'Giảm 500.000₫ cho đơn từ 15 triệu', 'fixed', 500000, 15000000, 500000, 1);
INSERT INTO `vouchers` (`code`, `title`, `type`, `value`, `min_order`, `max_discount`, `is_active`) VALUES ('GAMING10', 'Giảm 10% (tối đa 2 triệu) cho đơn từ 10 triệu', 'percent', 10, 10000000, 2000000, 1);
INSERT INTO `vouchers` (`code`, `title`, `type`, `value`, `min_order`, `max_discount`, `is_active`) VALUES ('SINHVIEN500', 'Ưu đãi Sinh viên: Giảm 500.000₫ đơn từ 10 triệu', 'fixed', 500000, 10000000, 500000, 1);
INSERT INTO `vouchers` (`code`, `title`, `type`, `value`, `min_order`, `max_discount`, `is_active`) VALUES ('FREESHIP', 'Miễn phí vận chuyển (giảm 50.000₫ phí ship)', 'shipping', 50000, 0, 50000, 1);

INSERT INTO `users` (`id`, `full_name`, `email`, `phone`, `role`, `status`, `hash_algorithm`, `password_salt`, `password_hash`, `must_change_password`, `reset_requested_at`, `created_at`, `updated_at`) VALUES ('USR-ADMIN-01', 'Quản Trị Viên T-ZONE', 'admin@t-zone.vn', '0369418837', 'admin', 'active', 'Salted-SHA256-1000x', 'tz2026adm9f4e2a1b8c7d6e5f0a1b2c3d', '4ba42b439d088ea98a76be0682d41e1ae60580df5fb514de76286613cd385103', 0, NULL, '2026-01-05 08:00:00', '2026-01-05 08:00:00');
INSERT INTO `users` (`id`, `full_name`, `email`, `phone`, `role`, `status`, `hash_algorithm`, `password_salt`, `password_hash`, `must_change_password`, `reset_requested_at`, `created_at`, `updated_at`) VALUES ('USR-CUST-01', 'Nguyễn Minh Khang', 'khachhang@t-zone.vn', '0909123456', 'user', 'active', 'Salted-SHA256-1000x', 'tz2026usr4c8d1e2f9a0b3c4d5e6f7a8b', 'e1369303b75832cd914ecbea0e97d5ecc7de217701bd26e05d4adead40c85c90', 0, NULL, '2026-02-14 09:30:00', '2026-02-14 09:30:00');

INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `note`, `payment_method`, `payment_status`, `payment_confirmed_at`, `payment_verified_at`, `payment_verified_by`, `voucher_code`, `discount_amount`, `shipping_fee`, `subtotal`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES ('TZ260101', NULL, 'Trần Quốc Bảo', '0912345601', 'baotran@example.com', '45 Lê Lợi, Q.1, TP.HCM', '', 'QR', 'paid', NULL, '2026-01-18 10:15:00', 'Hệ thống', 'T-ZONE500', 500000, 0, 69990000, 69490000, 'completed', '2026-01-18 10:15:00', '2026-01-18 10:15:00');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260101', 'SP01', 'TZ-2026-SCAR16', 'Laptop Gaming ASUS ROG Strix SCAR 16 (2026)', 'Tiêu chuẩn (32GB / 1TB SSD)', 69990000, 61500000, 1, 'assets/image/laptop/scar16_1.jpg');
INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `note`, `payment_method`, `payment_status`, `payment_confirmed_at`, `payment_verified_at`, `payment_verified_by`, `voucher_code`, `discount_amount`, `shipping_fee`, `subtotal`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES ('TZ260204', NULL, 'Phạm Hải Đăng', '0912345602', 'haidang@example.com', '12 Nguyễn Văn Cừ, Trà Vinh', '', 'COD', 'paid', NULL, '2026-02-12 14:20:00', 'Hệ thống', '', 0, 0, 42990000, 42990000, 'completed', '2026-02-12 14:20:00', '2026-02-12 14:20:00');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260204', 'SP02', 'TZ-2026-LEGION5', 'Laptop Lenovo Legion Pro 5 16IRX9', 'Tiêu chuẩn (32GB / 1TB SSD)', 42990000, 37500000, 1, 'assets/image/laptop/legion5_1.jpg');
INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `note`, `payment_method`, `payment_status`, `payment_confirmed_at`, `payment_verified_at`, `payment_verified_by`, `voucher_code`, `discount_amount`, `shipping_fee`, `subtotal`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES ('TZ260309', NULL, 'Lê Thanh Tú', '0912345603', 'thanhtu@example.com', '88 Cách Mạng Tháng 8, Q.3, TP.HCM', '', 'CARD', 'paid', NULL, '2026-03-21 09:40:00', 'Hệ thống', 'GAMING10', 2000000, 0, 52990000, 50990000, 'completed', '2026-03-21 09:40:00', '2026-03-21 09:40:00');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260309', 'SP11', 'TZ-2026-PC-CREATOR', 'PC Đồ Hoạ Creator Master AI (Ryzen 9 / RTX 4080 Super)', 'Tiêu chuẩn (64GB DDR5 / 2TB)', 52990000, 45800000, 1, 'assets/image/pc/creator_master_1.jpg');
INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `note`, `payment_method`, `payment_status`, `payment_confirmed_at`, `payment_verified_at`, `payment_verified_by`, `voucher_code`, `discount_amount`, `shipping_fee`, `subtotal`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES ('TZ260412', NULL, 'Võ Ngọc Hân', '0912345604', 'ngochan@example.com', '204 Pasteur, Q.3, TP.HCM', '', 'QR', 'paid', NULL, '2026-04-15 16:10:00', 'Hệ thống', '', 0, 0, 50880000, 50880000, 'completed', '2026-04-15 16:10:00', '2026-04-15 16:10:00');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260412', 'SP05', 'TZ-2026-MBP14', 'Apple MacBook Pro 14 inch M3 Pro (18GB / 512GB)', 'M3 Pro 18GB / 512GB', 48990000, 43200000, 1, 'assets/image/laptop/macbook14_1.jpg');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260412', 'SP14', 'TZ-2026-AKKO5075', 'Bàn Phím Cơ AKKO 5075B Plus Wireless RGB', 'AKKO V3 Cream Yellow Switch (Linear)', 1890000, 1420000, 1, 'assets/image/linh-kien/akko_kbd_1.jpg');
INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `note`, `payment_method`, `payment_status`, `payment_confirmed_at`, `payment_verified_at`, `payment_verified_by`, `voucher_code`, `discount_amount`, `shipping_fee`, `subtotal`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES ('TZ260507', NULL, 'Hoàng Gia Huy', '0912345605', 'giahuy@example.com', '77 Nguyễn Thiện Thành, TP. Trà Vinh', '', 'INSTALLMENT', 'paid', NULL, '2026-05-09 11:30:00', 'Hệ thống', '', 0, 0, 89990000, 89990000, 'completed', '2026-05-09 11:30:00', '2026-05-09 11:30:00');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260507', 'SP12', 'TZ-2026-PC-TITAN', 'PC Gaming Titan Ultra Flagship RTX 4090', 'Tiêu chuẩn (64GB / 2TB)', 89990000, 78500000, 1, 'assets/image/pc/titan_ultra_1.jpg');
INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `note`, `payment_method`, `payment_status`, `payment_confirmed_at`, `payment_verified_at`, `payment_verified_by`, `voucher_code`, `discount_amount`, `shipping_fee`, `subtotal`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES ('TZ260615', NULL, 'Đặng Tuấn Kiệt', '0912345606', 'tuankiet@example.com', '312 Võ Văn Tần, Q.3, TP.HCM', '', 'QR', 'paid', NULL, '2026-06-22 15:05:00', 'Hệ thống', 'T-ZONE500', 500000, 0, 54980000, 54480000, 'completed', '2026-06-22 15:05:00', '2026-06-22 15:05:00');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260615', 'SP10', 'TZ-2026-PC-DRAGON', 'PC Gaming MSI Dragon Fire RTX 4070 Super', 'Tiêu chuẩn (32GB DDR5 / 1TB)', 34990000, 30100000, 1, 'assets/image/pc/dragon_fire_1.jpg');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260615', 'SP09', 'TZ-2026-PC-BATTLE', 'PC Gaming T-ZONE Battle Pro RTX 4060', 'Tiêu chuẩn (16GB / 500GB SSD)', 19990000, 16800000, 1, 'assets/image/pc/battle_pro_1.jpg');
INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `note`, `payment_method`, `payment_status`, `payment_confirmed_at`, `payment_verified_at`, `payment_verified_by`, `voucher_code`, `discount_amount`, `shipping_fee`, `subtotal`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES ('TZ260711', NULL, 'Bùi Thu Thảo', '0912345607', 'thuthao@example.com', '19 Phạm Ngũ Lão, Trà Vinh', '', 'COD', 'paid', NULL, '2026-07-19 13:45:00', 'Hệ thống', '', 0, 0, 49480000, 49480000, 'completed', '2026-07-19 13:45:00', '2026-07-19 13:45:00');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260711', 'SP07', 'TZ-2026-ZENBOOK14', 'Laptop ASUS Zenbook 14 OLED AI (UX3405)', 'Core Ultra 7 / 16GB / 1TB', 26490000, 22900000, 1, 'assets/image/laptop/zenbook14_1.jpg');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260711', 'SP08', 'TZ-2026-ENVY360', 'Laptop HP Envy x360 14 2-in-1 AI', 'Tiêu chuẩn (16GB / 512GB)', 22990000, 19600000, 1, 'assets/image/laptop/envy360_1.jpg');
INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `note`, `payment_method`, `payment_status`, `payment_confirmed_at`, `payment_verified_at`, `payment_verified_by`, `voucher_code`, `discount_amount`, `shipping_fee`, `subtotal`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES ('TZ260820', NULL, 'Ngô Minh Đức', '0912345608', 'minhduc@example.com', '101 Hai Bà Trưng, Q.1, TP.HCM', '', 'CARD', 'paid', NULL, '2026-08-25 17:10:00', 'Hệ thống', 'T-ZONE500', 500000, 0, 66490000, 65990000, 'completed', '2026-08-25 17:10:00', '2026-08-25 17:10:00');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260820', 'SP06', 'TZ-2026-XPS15', 'Laptop Dell XPS 15 9530 OLED Touch', 'Tiêu chuẩn (16GB / 1TB SSD)', 44500000, 38900000, 1, 'assets/image/laptop/xps15_1.jpg');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260820', 'SP04', 'TZ-2026-KATANA15', 'Laptop Gaming MSI Katana 15 B13VEK', 'Tiêu chuẩn (16GB / 512GB)', 21990000, 18900000, 1, 'assets/image/laptop/katana15_1.jpg');
INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `note`, `payment_method`, `payment_status`, `payment_confirmed_at`, `payment_verified_at`, `payment_verified_by`, `voucher_code`, `discount_amount`, `shipping_fee`, `subtotal`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES ('TZ260914', NULL, 'Trương Hoàng Long', '0912345609', 'hoanglong@example.com', '64 Trần Phú, Trà Vinh', '', 'QR', 'paid', NULL, '2026-09-14 10:00:00', 'Hệ thống', '', 0, 0, 25770000, 25770000, 'completed', '2026-09-14 10:00:00', '2026-09-14 10:00:00');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260914', 'SP13', 'TZ-2026-OLED27', 'Màn Hình ASUS ROG Swift OLED PG27AQDM 27" 240Hz', 'Màn hình chuẩn (Fullbox)', 18990000, 16200000, 1, 'assets/image/linh-kien/rog_oled27_1.jpg');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260914', 'SP15', 'TZ-2026-G502X', 'Chuột Gaming Logitech G502 X Plus Lightspeed', 'Màu Đen (Black)', 3290000, 2650000, 1, 'assets/image/linh-kien/g502_mouse_1.jpg');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ260914', 'SP16', 'TZ-2026-CLOUD3', 'Tai Nghe Gaming HyperX Cloud III Wireless', 'Phiên bản Đen - Đỏ (Signature)', 3490000, 2790000, 1, 'assets/image/linh-kien/hyperx_audio_1.jpg');
INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `note`, `payment_method`, `payment_status`, `payment_confirmed_at`, `payment_verified_at`, `payment_verified_by`, `voucher_code`, `discount_amount`, `shipping_fee`, `subtotal`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES ('TZ261018', 'USR-CUST-01', 'Nguyễn Minh Khang', '0909123456', 'khachhang@t-zone.vn', 'P5 Nguyễn Thiện Thành, TP. Trà Vinh', '', 'QR', 'paid', NULL, '2026-10-18 09:15:00', 'Hệ thống', 'SINHVIEN500', 500000, 0, 26880000, 26380000, 'completed', '2026-10-18 09:15:00', '2026-10-18 09:15:00');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ261018', 'SP03', 'TZ-2026-NITRO16', 'Laptop Gaming Acer Nitro 16 Phoenix', 'Tiêu chuẩn (16GB / 512GB)', 24990000, 21400000, 1, 'assets/image/laptop/nitro16_1.jpg');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ261018', 'SP14', 'TZ-2026-AKKO5075', 'Bàn Phím Cơ AKKO 5075B Plus Wireless RGB', 'AKKO V3 Cream Yellow Switch (Linear)', 1890000, 1420000, 1, 'assets/image/linh-kien/akko_kbd_1.jpg');
INSERT INTO `orders` (`id`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `note`, `payment_method`, `payment_status`, `payment_confirmed_at`, `payment_verified_at`, `payment_verified_by`, `voucher_code`, `discount_amount`, `shipping_fee`, `subtotal`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES ('TZ261105', NULL, 'Lý Gia Bảo', '0912345611', 'giabao@example.com', '250 Điện Biên Phủ, Q. Bình Thạnh, TP.HCM', '', 'COD', 'paid', NULL, '2026-11-05 15:30:00', 'Hệ thống', '', 0, 0, 34990000, 34990000, 'completed', '2026-11-05 15:30:00', '2026-11-05 15:30:00');
INSERT INTO `order_items` (`order_id`, `product_id`, `sku`, `product_name`, `config_label`, `unit_price`, `cost_price`, `qty`, `image`) VALUES ('TZ261105', 'SP10', 'TZ-2026-PC-DRAGON', 'PC Gaming MSI Dragon Fire RTX 4070 Super', 'Tiêu chuẩn (32GB DDR5 / 1TB)', 34990000, 30100000, 1, 'assets/image/pc/dragon_fire_1.jpg');

INSERT INTO `site_settings` (`id`, `site_name`, `site_title_suffix`, `logo_url`, `footer_desc`, `address`, `phone`, `email`, `working_hours`, `hero_banner_url`, `hero_tag`, `hero_title`, `hero_desc`, `promo_banner1_url`, `promo_title1`, `promo_desc1`, `promo_banner2_url`, `promo_title2`, `promo_desc2`, `bank_code`, `bank_name`, `bank_bin`, `account_number`, `account_name`) VALUES (1, 'T-ZONE', 'Siêu Thị Máy Tính & Laptop Gaming Hàng Đầu', 'assets/logo.png', 'T-ZONE - Hệ thống bán lẻ máy tính, laptop gaming, linh kiện điện tử và thiết bị công nghệ chính hãng hàng đầu Việt Nam. Cam kết dịch vụ tận tâm và hậu mãi vượt trội.', 'P5 Nguyễn Thiện Thành, Phường 5, TP. Trà Vinh', '0369 418 837', 'lenhatthanh2k9@gmail.com', '08:00 – 21:00 (Làm việc cả ngày lễ)', 'assets/image/banners/banner-hero.jpg', 'THẾ HỆ MỚI 2026', 'Đỉnh Cao Sức Mạnh PC & Laptop AI', 'Trang bị vi xử lý Intel Core Gen 14, AMD Ryzen Zen 4 và GPU NVIDIA GeForce RTX 40 Series. Trải nghiệm chiến game 4K mượt mà vượt trội!', 'assets/image/banners/banner-promo1.jpg', 'Laptop Gaming Giảm Sốc', 'Tặng trọn bộ Balo Gaming + Chuột không dây cao cấp', 'assets/image/banners/banner-promo2.jpg', 'Build PC Chuyên Nghiệp', 'Tặng ngay gói tản nhiệt nước AIO ARGB 360 trị giá 2.500.000₫', 'ACB', 'Ngân hàng TMCP Á Châu (ACB)', '970416', '27175251', 'LE NHAT THANH');

SET FOREIGN_KEY_CHECKS = 1;
