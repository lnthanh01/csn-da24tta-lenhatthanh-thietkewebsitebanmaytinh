/* ==========================================================================
   T-ZONE - DỮ LIỆU GỐC & SEED DATA (DATA.JS)
   16 sản phẩm tương ứng bộ ảnh assets/image/, vouchers, tài khoản mã hóa mẫu,
   đơn hàng lịch sử cho biểu đồ doanh thu, bài viết & FAQ.
   ========================================================================== */

const CATEGORY_TREE = [
    {
        id: 'laptop',
        label: 'Laptop',
        shortLabel: 'Laptop',
        icon: 'fa-laptop',
        description: 'Laptop Gaming, Văn Phòng, Laptop AI & Đồ Hoạ',
        children: [
            { id: 'laptop-gaming', label: 'Laptop Gaming' },
            { id: 'laptop-office', label: 'Laptop Văn Phòng' },
            { id: 'laptop-ai', label: 'Laptop AI' },
            { id: 'laptop-creator', label: 'Laptop Đồ Hoạ & Creator' }
        ]
    },
    {
        id: 'pc',
        label: 'PC Theo Phân Khúc',
        shortLabel: 'PC',
        icon: 'fa-desktop',
        description: 'Cấu hình PC từ Văn Phòng tới Gaming & Workstation',
        children: [
            { id: 'pc-office', label: 'PC Văn Phòng' },
            { id: 'pc-gaming-mid', label: 'PC Gaming Tầm Trung' },
            { id: 'pc-gaming-high', label: 'PC Gaming Cao Cấp' },
            { id: 'pc-workstation', label: 'PC Đồ Hoạ & AI' }
        ]
    },
    {
        id: 'linh-kien',
        label: 'Linh Kiện PC',
        shortLabel: 'Linh kiện PC',
        icon: 'fa-microchip',
        description: 'CPU, Mainboard, RAM, Card đồ họa, Ổ cứng, Nguồn, Thùng Case',
        children: [
            { id: 'lk-cpu', label: 'CPU - Vi xử lý' },
            { id: 'lk-main', label: 'Mainboard - Bo mạch chủ' },
            { id: 'lk-ram', label: 'RAM - Bộ nhớ trong' },
            { id: 'lk-vga', label: 'Card đồ họa (VGA)' },
            { id: 'lk-ssd', label: 'Ổ cứng (SSD / HDD)' },
            { id: 'lk-psu', label: 'Nguồn máy tính (PSU)' },
            { id: 'lk-case', label: 'Thùng Case (Vỏ máy)' }
        ]
    },
    {
        id: 'phu-kien',
        label: 'Phụ Kiện',
        shortLabel: 'Phụ kiện',
        icon: 'fa-keyboard',
        description: 'Màn hình, Bàn phím, Chuột, Tai nghe, Máy in',
        children: [
            { id: 'pk-man-hinh', label: 'Màn hình máy tính' },
            { id: 'pk-ban-phim', label: 'Bàn phím cơ' },
            { id: 'pk-chuot', label: 'Chuột máy tính' },
            { id: 'pk-tai-nghe', label: 'Tai nghe Gaming' },
            { id: 'pk-may-in', label: 'Máy in & Thiết bị VP' }
        ]
    }
];

const SUBCATEGORY_LABELS = CATEGORY_TREE.reduce((acc, cat) => {
    cat.children.forEach(sub => {
        acc[sub.id] = sub.label;
    });
    return acc;
}, {});

const CATEGORY_LABELS = {
    'all': 'Tất cả sản phẩm',
    'laptop': 'Laptop',
    'pc': 'PC Theo Phân Khúc',
    'linh-kien': 'Linh Kiện PC',
    'phu-kien': 'Phụ Kiện',
    ...SUBCATEGORY_LABELS
};

const LEGACY_CATEGORY_MAP = {
    'laptop-gaming': { category: 'laptop', subCategory: 'laptop-gaming' },
    'laptop-office': { category: 'laptop', subCategory: 'laptop-office' },
    'pc-gaming': { category: 'pc', subCategory: '' }
};

const AVAILABLE_ASSET_IMAGES = [
    { label: 'Logo mặc định T-ZONE', path: 'assets/logo.png' },
    { label: 'Banner chính Trang chủ (Hero)', path: 'assets/image/banners/banner-hero.jpg' },
    { label: 'Banner phụ 1 (Laptop Gaming)', path: 'assets/image/banners/banner-promo1.jpg' },
    { label: 'Banner phụ 2 (Build PC)', path: 'assets/image/banners/banner-promo2.jpg' },
    { label: 'ASUS ROG Strix SCAR 16 (Góc 1)', path: 'assets/image/laptop/scar16_1.jpg' },
    { label: 'ASUS ROG Strix SCAR 16 (Góc 2)', path: 'assets/image/laptop/scar16_2.jpg' },
    { label: 'Lenovo Legion Pro 5 (Góc 1)', path: 'assets/image/laptop/legion5_1.jpg' },
    { label: 'Lenovo Legion Pro 5 (Góc 2)', path: 'assets/image/laptop/legion5_2.jpg' },
    { label: 'Acer Nitro 16 Phoenix (Góc 1)', path: 'assets/image/laptop/nitro16_1.jpg' },
    { label: 'Acer Nitro 16 Phoenix (Góc 2)', path: 'assets/image/laptop/nitro16_2.jpg' },
    { label: 'MSI Katana 15 (Góc 1)', path: 'assets/image/laptop/katana15_1.jpg' },
    { label: 'MSI Katana 15 (Góc 2)', path: 'assets/image/laptop/katana15_2.jpg' },
    { label: 'MacBook Pro 14 M3 Pro (Góc 1)', path: 'assets/image/laptop/macbook14_1.jpg' },
    { label: 'MacBook Pro 14 M3 Pro (Góc 2)', path: 'assets/image/laptop/macbook14_2.jpg' },
    { label: 'Dell XPS 15 OLED (Góc 1)', path: 'assets/image/laptop/xps15_1.jpg' },
    { label: 'Dell XPS 15 OLED (Góc 2)', path: 'assets/image/laptop/xps15_2.jpg' },
    { label: 'ASUS Zenbook 14 OLED (Góc 1)', path: 'assets/image/laptop/zenbook14_1.jpg' },
    { label: 'ASUS Zenbook 14 OLED (Góc 2)', path: 'assets/image/laptop/zenbook14_2.jpg' },
    { label: 'HP Envy x360 14 (Góc 1)', path: 'assets/image/laptop/envy360_1.jpg' },
    { label: 'HP Envy x360 14 (Góc 2)', path: 'assets/image/laptop/envy360_2.jpg' },
    { label: 'PC Battle Pro RTX 4060 (Góc 1)', path: 'assets/image/pc/battle_pro_1.jpg' },
    { label: 'PC Battle Pro RTX 4060 (Góc 2)', path: 'assets/image/pc/battle_pro_2.jpg' },
    { label: 'PC Dragon Fire RTX 4070S (Góc 1)', path: 'assets/image/pc/dragon_fire_1.jpg' },
    { label: 'PC Dragon Fire RTX 4070S (Góc 2)', path: 'assets/image/pc/dragon_fire_2.jpg' },
    { label: 'PC Creator Master AI (Góc 1)', path: 'assets/image/pc/creator_master_1.jpg' },
    { label: 'PC Creator Master AI (Góc 2)', path: 'assets/image/pc/creator_master_2.jpg' },
    { label: 'PC Titan Ultra RTX 4090 (Góc 1)', path: 'assets/image/pc/titan_ultra_1.jpg' },
    { label: 'PC Titan Ultra RTX 4090 (Góc 2)', path: 'assets/image/pc/titan_ultra_2.jpg' },
    { label: 'Màn hình ASUS ROG OLED 27"', path: 'assets/image/linh-kien/rog_oled27_1.jpg' },
    { label: 'Màn hình ASUS ROG OLED 27" (Mặt sau)', path: 'assets/image/linh-kien/rog_oled27_2.jpg' },
    { label: 'Bàn phím cơ AKKO 5075B Plus (1)', path: 'assets/image/linh-kien/akko_kbd_1.jpg' },
    { label: 'Bàn phím cơ AKKO 5075B Plus (2)', path: 'assets/image/linh-kien/akko_kbd_2.jpg' },
    { label: 'Chuột Logitech G502 X Plus (1)', path: 'assets/image/linh-kien/g502_mouse_1.jpg' },
    { label: 'Chuột Logitech G502 X Plus (2)', path: 'assets/image/linh-kien/g502_mouse_2.jpg' },
    { label: 'Tai nghe HyperX Cloud III (1)', path: 'assets/image/linh-kien/hyperx_audio_1.jpg' },
    { label: 'Tai nghe HyperX Cloud III (2)', path: 'assets/image/linh-kien/hyperx_audio_2.jpg' },
    { label: 'PC Văn phòng T-ZONE Office S1', path: 'assets/image/pc/pc_office_1.svg' },
    { label: 'CPU Intel Core Ultra 7 265K', path: 'assets/image/linh-kien/cpu_intel_ultra.svg' },
    { label: 'Mainboard ASUS ROG STRIX Z790-A', path: 'assets/image/linh-kien/main_z790.svg' },
    { label: 'RAM Corsair Vengeance RGB DDR5 32GB', path: 'assets/image/linh-kien/ram_ddr5.svg' },
    { label: 'Card đồ họa MSI RTX 4070 SUPER 12GB', path: 'assets/image/linh-kien/vga_rtx4070s.svg' },
    { label: 'SSD Samsung 990 PRO 2TB NVMe', path: 'assets/image/linh-kien/ssd_990pro.svg' },
    { label: 'Nguồn Corsair RM850e 850W Gold', path: 'assets/image/linh-kien/psu_rm850e.svg' },
    { label: 'Máy in Laser Brother HL-L2366DW', path: 'assets/image/linh-kien/printer_brother.svg' }
];

const PRODUCTS_DATA = [
    {
        id: 'SP01',
        sku: 'TZ-2026-SCAR16',
        name: 'Laptop Gaming ASUS ROG Strix SCAR 16 (2026)',
        brand: 'ASUS',
        category: 'laptop',
        subCategory: 'laptop-gaming',
        components: ['cpu-intel', 'gpu-rtx'],
        badge: 'hot',
        flashSale: true,
        price: 69990000,
        oldPrice: 76990000,
        costPrice: 61500000,
        stock: 8,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'i9-14900HX • RTX 4080 12GB • 32GB DDR5 • 1TB SSD',
        images: [
            'assets/image/laptop/scar16_1.jpg',
            'assets/image/laptop/scar16_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (32GB / 1TB SSD)', extraPrice: 0 },
            { label: 'Nâng cấp RAM 64GB (+2.400.000₫)', extraPrice: 2400000 },
            { label: 'Nâng cấp SSD 2TB (+1.900.000₫)', extraPrice: 1900000 }
        ],
        gifts: [
            'Tặng Balo ROG Archer Gaming trị giá 2.200.000₫',
            'Tặng Chuột không dây ASUS ROG Gladius III',
            'Giảm thêm 500.000₫ cho Học sinh - Sinh viên',
            'Miễn phí vệ sinh, tra keo tản nhiệt kim loại lỏng trọn đời'
        ],
        specs: {
            'Vi xử lý (CPU)': 'Intel Core i9-14900HX (24 nhân 32 luồng, tối đa 5.8GHz)',
            'Card đồ họa (GPU)': 'NVIDIA GeForce RTX 4080 12GB GDDR6 (175W TGP)',
            'RAM': '32GB DDR5 5600MHz (2 khe, tối đa 64GB)',
            'Ổ cứng': '1TB PCIe 4.0 NVMe M.2 Performance SSD',
            'Màn hình': '16 inch ROG Nebula HDR Mini-LED QHD+ 240Hz, 100% DCI-P3',
            'Hệ thống tản nhiệt': 'ROG Intelligent Cooling 3 quạt + Keo kim loại lỏng',
            'Pin & Trọng lượng': '90WHrs • 2.5 kg'
        },
        description: `
            <p><strong>ASUS ROG Strix SCAR 16</strong> là cỗ máy chiến game và làm đồ họa 3D hạng nặng dành cho game thủ chuyên nghiệp.</p>
            <h4>Hiệu năng dẫn đầu phân khúc</h4>
            <ul>
                <li>Sức mạnh vượt trội từ CPU Intel Core i9-14900HX kết hợp GPU RTX 4080 TGP 175W.</li>
                <li>Màn hình Mini-LED 240Hz độ sáng 1100 nits tái tạo màu sắc chuẩn xác cho cả chơi game FPS lẫn dựng phim.</li>
                <li>Bàn phím Per-Key RGB cùng dải LED gầm Aura Sync nổi bật.</li>
            </ul>
        `
    },
    {
        id: 'SP02',
        sku: 'TZ-2026-LEGION5',
        name: 'Laptop Lenovo Legion Pro 5 16IRX9',
        brand: 'Lenovo',
        category: 'laptop',
        subCategory: 'laptop-gaming',
        components: ['cpu-intel', 'gpu-rtx'],
        badge: 'sale',
        flashSale: false,
        price: 42990000,
        oldPrice: 47990000,
        costPrice: 37500000,
        stock: 11,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'i7-14650HX • RTX 4070 8GB • 32GB • 1TB SSD',
        images: [
            'assets/image/laptop/legion5_1.jpg',
            'assets/image/laptop/legion5_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (32GB / 1TB SSD)', extraPrice: 0 },
            { label: 'Nâng cấp SSD 2TB (+1.900.000₫)', extraPrice: 1900000 }
        ],
        gifts: [
            'Tặng Balo Lenovo Legion Armored chính hãng',
            'Tặng Lót chuột Gaming khổ lớn T-ZONE',
            'Hỗ trợ trả góp 0% lãi suất qua thẻ tín dụng'
        ],
        specs: {
            'Vi xử lý (CPU)': 'Intel Core i7-14650HX (16 nhân 24 luồng, up to 5.2GHz)',
            'Card đồ họa (GPU)': 'NVIDIA GeForce RTX 4070 8GB GDDR6 (140W)',
            'RAM': '32GB DDR5-5600MHz',
            'Ổ cứng': '1TB SSD M.2 PCIe 4.0x4 NVMe',
            'Màn hình': '16 inch WQXGA (2560x1600) IPS 240Hz, 500 nits, 100% sRGB',
            'Tản nhiệt': 'Legion ColdFront tích hợp chip AI LA1',
            'Trọng lượng': '2.5 kg'
        },
        description: `
            <p><strong>Lenovo Legion Pro 5</strong> kết hợp thiết kế tối giản sang trọng với hiệu suất tản nhiệt ColdFront mát mẻ ổn định.</p>
            <ul>
                <li>Chip AI LA1 tự động tối ưu điện năng giữa CPU và GPU theo từng tựa game.</li>
                <li>Hệ thống cổng kết nối bố trí phía sau giúp góc setup gọn gàng.</li>
            </ul>
        `
    },
    {
        id: 'SP03',
        sku: 'TZ-2026-NITRO16',
        name: 'Laptop Gaming Acer Nitro 16 Phoenix',
        brand: 'Acer',
        category: 'laptop',
        subCategory: 'laptop-gaming',
        components: ['cpu-amd', 'gpu-rtx'],
        badge: 'hot',
        flashSale: true,
        price: 24990000,
        oldPrice: 29990000,
        costPrice: 21400000,
        stock: 15,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Ryzen 7 7840HS • RTX 4050 6GB • 16GB • 512GB',
        images: [
            'assets/image/laptop/nitro16_1.jpg',
            'assets/image/laptop/nitro16_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (16GB / 512GB)', extraPrice: 0 },
            { label: 'Nâng cấp RAM 32GB (+1.200.000₫)', extraPrice: 1200000 },
            { label: 'Nâng cấp SSD 1TB (+950.000₫)', extraPrice: 950000 }
        ],
        gifts: [
            'Tặng Balo Predator Utility + Chuột Gaming',
            'Giảm thêm 500.000₫ cho Tân sinh viên',
            'Bảo hành nhanh 3S1 chính hãng Acer'
        ],
        specs: {
            'Vi xử lý (CPU)': 'AMD Ryzen 7 7840HS (8 nhân 16 luồng, up to 5.1GHz)',
            'Card đồ họa (GPU)': 'NVIDIA GeForce RTX 4050 6GB GDDR6',
            'RAM': '16GB DDR5 5600MHz',
            'Ổ cứng': '512GB PCIe NVMe SSD',
            'Màn hình': '16 inch WUXGA (1920x1200) 165Hz, 100% sRGB, 400 nits',
            'Trọng lượng': '2.6 kg'
        },
        description: `
            <p><strong>Acer Nitro 16 Phoenix</strong> là lựa chọn gaming quốc dân tầm trung với màn hình chuẩn màu 100% sRGB tỷ lệ 16:10 rộng rãi.</p>
            <ul>
                <li>Keo tản nhiệt kim loại lỏng giúp CPU Ryzen 7 duy trì xung nhịp cao ổn định.</li>
                <li>Phù hợp cho sinh viên IT, thiết kế 2D/3D và chiến mượt mọi tựa game AAA ở Full HD+.</li>
            </ul>
        `
    },
    {
        id: 'SP04',
        sku: 'TZ-2026-KATANA15',
        name: 'Laptop Gaming MSI Katana 15 B13VEK',
        brand: 'MSI',
        category: 'laptop',
        subCategory: 'laptop-gaming',
        components: ['cpu-intel', 'gpu-rtx'],
        badge: 'sale',
        flashSale: false,
        price: 21990000,
        oldPrice: 25490000,
        costPrice: 18900000,
        stock: 9,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'i7-13620H • RTX 4050 6GB • 16GB • 512GB SSD',
        images: [
            'assets/image/laptop/katana15_1.jpg',
            'assets/image/laptop/katana15_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (16GB / 512GB)', extraPrice: 0 },
            { label: 'Nâng cấp RAM 32GB (+1.200.000₫)', extraPrice: 1200000 }
        ],
        gifts: [
            'Tặng Balo MSI Essential Backpack',
            'Tặng Chuột Gaming MSI M99 Pro',
            'Cài đặt phần mềm học tập & tối ưu Windows miễn phí'
        ],
        specs: {
            'Vi xử lý (CPU)': 'Intel Core i7-13620H (10 nhân 16 luồng)',
            'Card đồ họa (GPU)': 'NVIDIA GeForce RTX 4050 6GB GDDR6',
            'RAM': '16GB DDR5 5200MHz',
            'Ổ cứng': '512GB NVMe PCIe Gen4 SSD',
            'Màn hình': '15.6 inch FHD IPS 144Hz',
            'Trọng lượng': '2.25 kg'
        },
        description: `
            <p><strong>MSI Katana 15</strong> mang thiết kế sắc bén, bàn phím RGB 4 vùng cùng hiệu năng ổn định trong phân khúc giá dễ tiếp cận.</p>
        `
    },
    {
        id: 'SP05',
        sku: 'TZ-2026-MBP14',
        name: 'Apple MacBook Pro 14 inch M3 Pro (18GB / 512GB)',
        brand: 'Apple',
        category: 'laptop',
        subCategory: 'laptop-creator',
        components: ['cpu-apple'],
        badge: 'new',
        flashSale: false,
        price: 48990000,
        oldPrice: 52990000,
        costPrice: 43200000,
        stock: 7,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Apple M3 Pro • 18GB Unified • 512GB • Liquid Retina XDR',
        images: [
            'assets/image/laptop/macbook14_1.jpg',
            'assets/image/laptop/macbook14_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'M3 Pro 18GB / 512GB', extraPrice: 0 },
            { label: 'M3 Pro 18GB / 1TB (+4.500.000₫)', extraPrice: 4500000 }
        ],
        gifts: [
            'Tặng Túi chống sốc Tomtoc cao cấp',
            'Tặng Hub chuyển đổi Type-C đa năng 6-in-1',
            'Bảo hành chính hãng Apple Việt Nam 12 tháng'
        ],
        specs: {
            'Chip xử lý': 'Apple M3 Pro (11-core CPU, 14-core GPU, 16-core Neural Engine)',
            'Bộ nhớ RAM': '18GB Unified Memory',
            'Ổ cứng': '512GB SSD tốc độ cao',
            'Màn hình': '14.2 inch Liquid Retina XDR (3024x1964) ProMotion 120Hz',
            'Thời lượng pin': 'Lên đến 18 giờ phát video',
            'Trọng lượng': '1.61 kg • Vỏ nhôm nguyên khối Space Black'
        },
        description: `
            <p><strong>MacBook Pro 14 M3 Pro</strong> là chuẩn mực cho lập trình viên, nhà dựng phim và thiết kế đồ họa di động.</p>
            <ul>
                <li>Màn hình Liquid Retina XDR 1600 nits hiển thị dải màu P3 tuyệt đẹp.</li>
                <li>Thời lượng pin cả ngày dài mà hiệu năng vẫn đạt tối đa ngay cả khi không cắm sạc.</li>
            </ul>
        `
    },
    {
        id: 'SP06',
        sku: 'TZ-2026-XPS15',
        name: 'Laptop Dell XPS 15 9530 OLED Touch',
        brand: 'Dell',
        category: 'laptop',
        subCategory: 'laptop-creator',
        components: ['cpu-intel', 'gpu-rtx'],
        badge: 'hot',
        flashSale: false,
        price: 44500000,
        oldPrice: 49900000,
        costPrice: 38900000,
        stock: 4,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'i7-13700H • RTX 4060 • 16GB • 1TB • 3.5K OLED Touch',
        images: [
            'assets/image/laptop/xps15_1.jpg',
            'assets/image/laptop/xps15_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (16GB / 1TB SSD)', extraPrice: 0 },
            { label: 'Nâng cấp RAM 32GB (+1.500.000₫)', extraPrice: 1500000 }
        ],
        gifts: [
            'Tặng Túi da chống sốc cao cấp T-ZONE',
            'Tặng Chuột không dây văn phòng cao cấp',
            'Hỗ trợ bảo hành Dell ProSupport tận nơi'
        ],
        specs: {
            'Vi xử lý (CPU)': 'Intel Core i7-13700H (14 nhân 20 luồng)',
            'Card đồ họa (GPU)': 'NVIDIA GeForce RTX 4060 8GB GDDR6',
            'RAM': '16GB DDR5 4800MHz',
            'Ổ cứng': '1TB M.2 PCIe NVMe SSD',
            'Màn hình': '15.6 inch 3.5K (3456x2160) OLED Cảm ứng, viền InfinityEdge',
            'Trọng lượng': '1.86 kg • Nhôm CNC & Sợi Carbon'
        },
        description: `
            <p><strong>Dell XPS 15 9530</strong> mang vẻ đẹp doanh nhân tinh tế kết hợp màn hình OLED 3.5K cảm ứng siêu sắc nét cùng GPU RTX 4060.</p>
        `
    },
    {
        id: 'SP07',
        sku: 'TZ-2026-ZENBOOK14',
        name: 'Laptop ASUS Zenbook 14 OLED AI (UX3405)',
        brand: 'ASUS',
        category: 'laptop',
        subCategory: 'laptop-ai',
        components: ['cpu-intel'],
        badge: 'new',
        flashSale: false,
        price: 26490000,
        oldPrice: 29990000,
        costPrice: 22900000,
        stock: 14,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Core Ultra 7 155H • 16GB • 1TB SSD • 3K OLED 120Hz',
        images: [
            'assets/image/laptop/zenbook14_1.jpg',
            'assets/image/laptop/zenbook14_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Core Ultra 7 / 16GB / 1TB', extraPrice: 0 },
            { label: 'Bản RAM 32GB / 1TB (+2.500.000₫)', extraPrice: 2500000 }
        ],
        gifts: [
            'Tặng Bao da chính hãng ASUS Zenbook',
            'Tặng Chuột không dây Silent',
            'Tặng gói Office bản quyền 1 năm'
        ],
        specs: {
            'Vi xử lý (CPU)': 'Intel Core Ultra 7 155H (tích hợp NPU Intel AI Boost)',
            'Đồ họa': 'Intel Arc Graphics',
            'RAM': '16GB LPDDR5X on board',
            'Ổ cứng': '1TB M.2 NVMe PCIe 4.0 SSD',
            'Màn hình': '14 inch 3K (2880x1800) Lumina OLED 120Hz',
            'Trọng lượng': 'Siêu nhẹ chỉ 1.2 kg • Mỏng 14.9mm'
        },
        description: `
            <p><strong>ASUS Zenbook 14 OLED AI</strong> trang bị chip Intel Core Ultra tích hợp nhân AI chuyên dụng, mỏng nhẹ chỉ 1.2kg cho công việc di chuyển liên tục.</p>
        `
    },
    {
        id: 'SP08',
        sku: 'TZ-2026-ENVY360',
        name: 'Laptop HP Envy x360 14 2-in-1 AI',
        brand: 'HP',
        category: 'laptop',
        subCategory: 'laptop-office',
        components: ['cpu-amd'],
        badge: 'sale',
        flashSale: false,
        price: 22990000,
        oldPrice: 26500000,
        costPrice: 19600000,
        stock: 10,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Ryzen 7 8840HS • 16GB • 512GB • Cảm ứng xoay 360°',
        images: [
            'assets/image/laptop/envy360_1.jpg',
            'assets/image/laptop/envy360_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (16GB / 512GB)', extraPrice: 0 },
            { label: 'Kèm Bút cảm ứng HP Rechargeable (+1.100.000₫)', extraPrice: 1100000 }
        ],
        gifts: [
            'Tặng Túi chống sốc thời trang HP',
            'Tặng Chuột Bluetooth đa thiết bị',
            'Bảo hành tận nhà HP VIP Care'
        ],
        specs: {
            'Vi xử lý (CPU)': 'AMD Ryzen 7 8840HS tích hợp Ryzen AI',
            'Đồ họa': 'AMD Radeon 780M Graphics',
            'RAM': '16GB LPDDR5-6400MHz',
            'Ổ cứng': '512GB PCIe Gen4 NVMe M.2 SSD',
            'Màn hình': '14 inch 2.8K OLED cảm ứng xoay gập 360 độ',
            'Trọng lượng': '1.39 kg'
        },
        description: `
            <p><strong>HP Envy x360 14</strong> linh hoạt chuyển đổi giữa laptop và máy tính bảng, phục vụ hoàn hảo cho ghi chú, thuyết trình và sáng tạo nội dung.</p>
        `
    },
    {
        id: 'SP09',
        sku: 'TZ-2026-PC-BATTLE',
        name: 'PC Gaming T-ZONE Battle Pro RTX 4060',
        brand: 'ASUS',
        category: 'pc',
        subCategory: 'pc-gaming-mid',
        components: ['cpu-intel', 'gpu-rtx'],
        badge: 'sale',
        flashSale: true,
        price: 19990000,
        oldPrice: 23490000,
        costPrice: 16800000,
        stock: 12,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'i5-13400F • RTX 4060 8GB • 16GB DDR4 • 500GB NVMe',
        images: [
            'assets/image/pc/battle_pro_1.jpg',
            'assets/image/pc/battle_pro_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (16GB / 500GB SSD)', extraPrice: 0 },
            { label: 'Nâng cấp RAM 32GB (+1.200.000₫)', extraPrice: 1200000 },
            { label: 'Nâng cấp SSD 1TB (+900.000₫)', extraPrice: 900000 }
        ],
        gifts: [
            'Tặng Bộ Phím Chuột Gaming LED RGB',
            'Miễn phí lắp ráp, đi dây thẩm mỹ & cài đặt Windows',
            'Tặng Lót chuột cỡ lớn 80x30cm'
        ],
        specs: {
            'CPU': 'Intel Core i5-13400F (10 nhân 16 luồng, up to 4.6GHz)',
            'Mainboard': 'ASUS PRIME B760M-K D4',
            'VGA': 'ASUS Dual GeForce RTX 4060 OC 8GB',
            'RAM': '16GB (2x8GB) DDR4 3200MHz RGB',
            'SSD': '500GB NVMe PCIe Gen 4.0',
            'Nguồn & Vỏ Case': '650W 80 Plus Bronze • Case Kính cường lực 4 Fan ARGB'
        },
        description: `
            <p><strong>PC Gaming Battle Pro</strong> tối ưu hiệu năng/giá thành, chiến mượt các game Esport ở 240+ FPS và game AAA ở mức thiết lập High/Ultra Full HD.</p>
        `
    },
    {
        id: 'SP10',
        sku: 'TZ-2026-PC-DRAGON',
        name: 'PC Gaming MSI Dragon Fire RTX 4070 Super',
        brand: 'MSI',
        category: 'pc',
        subCategory: 'pc-gaming-high',
        components: ['cpu-intel', 'gpu-rtx'],
        badge: 'hot',
        flashSale: false,
        price: 34990000,
        oldPrice: 39990000,
        costPrice: 30100000,
        stock: 6,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'i7-14700K • RTX 4070 Super • 32GB DDR5 • 1TB NVMe',
        images: [
            'assets/image/pc/dragon_fire_1.jpg',
            'assets/image/pc/dragon_fire_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (32GB DDR5 / 1TB)', extraPrice: 0 },
            { label: 'Nâng cấp SSD 2TB (+1.900.000₫)', extraPrice: 1900000 }
        ],
        gifts: [
            'Tặng Tản nhiệt nước AIO ARGB 240mm lắp sẵn',
            'Tặng USB WiFi Dual Band tốc độ cao',
            'Bảo hành phần cứng chính hãng 36 tháng theo từng linh kiện'
        ],
        specs: {
            'CPU': 'Intel Core i7-14700K (20 nhân 28 luồng, up to 5.6GHz)',
            'Mainboard': 'MSI PRO Z790-P WIFI DDR5',
            'VGA': 'MSI GeForce RTX 4070 SUPER 12GB GAMING X SLIM',
            'RAM': '32GB (2x16GB) DDR5 6000MHz RGB',
            'SSD': '1TB Kingston KC3000 PCIe 4.0 NVMe',
            'Nguồn & Tản nhiệt': '750W 80 Plus Gold Full Modular • Tản nước AIO 240mm'
        },
        description: `
            <p><strong>MSI Dragon Fire</strong> chinh phục độ phân giải 2K 144Hz+ trên các bom tấn AAA, đồng thời hỗ trợ livestream và dựng video 4K mượt mà.</p>
        `
    },
    {
        id: 'SP11',
        sku: 'TZ-2026-PC-CREATOR',
        name: 'PC Đồ Hoạ Creator Master AI (Ryzen 9 / RTX 4080 Super)',
        brand: 'ASUS',
        category: 'pc',
        subCategory: 'pc-workstation',
        components: ['cpu-amd', 'gpu-rtx'],
        badge: 'new',
        flashSale: false,
        price: 52990000,
        oldPrice: 58990000,
        costPrice: 45800000,
        stock: 5,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Ryzen 9 7950X • RTX 4080 Super • 64GB DDR5 • 2TB SSD',
        images: [
            'assets/image/pc/creator_master_1.jpg',
            'assets/image/pc/creator_master_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (64GB DDR5 / 2TB)', extraPrice: 0 },
            { label: 'Nâng cấp RAM 128GB (+4.800.000₫)', extraPrice: 4800000 }
        ],
        gifts: [
            'Tặng Gói tản nhiệt nước AIO 360mm cao cấp',
            'Giao lắp tận nơi & cân màu màn hình miễn phí',
            'Hỗ trợ cài đặt bộ phần mềm Adobe / Blender / AI Local'
        ],
        specs: {
            'CPU': 'AMD Ryzen 9 7950X (16 nhân 32 luồng, up to 5.7GHz)',
            'Mainboard': 'ASUS ProArt X670E-CREATOR WIFI',
            'VGA': 'ASUS ProArt GeForce RTX 4080 SUPER 16GB',
            'RAM': '64GB (2x32GB) DDR5 6000MHz',
            'SSD': '2TB Samsung 990 Pro PCIe 4.0 NVMe',
            'Nguồn': '850W 80 Plus Gold ATX 3.0'
        },
        description: `
            <p><strong>Creator Master AI</strong> được tối ưu chuyên biệt cho Render 3D, kiến trúc Lumion/V-Ray, dựng phim 8K và huấn luyện mô hình AI cục bộ.</p>
        `
    },
    {
        id: 'SP12',
        sku: 'TZ-2026-PC-TITAN',
        name: 'PC Gaming Titan Ultra Flagship RTX 4090',
        brand: 'ASUS',
        category: 'pc',
        subCategory: 'pc-gaming-high',
        components: ['cpu-intel', 'gpu-rtx'],
        badge: 'hot',
        flashSale: false,
        price: 89990000,
        oldPrice: 98990000,
        costPrice: 78500000,
        stock: 3,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'i9-14900KS • RTX 4090 24GB • 64GB DDR5 • 2TB NVMe',
        images: [
            'assets/image/pc/titan_ultra_1.jpg',
            'assets/image/pc/titan_ultra_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (64GB / 2TB)', extraPrice: 0 },
            { label: 'Nâng cấp 4TB RAID0 (+3.800.000₫)', extraPrice: 3800000 }
        ],
        gifts: [
            'Tặng Tản nhiệt nước AIO ROG Ryujin III 360',
            'Tặng Giá đỡ VGA chống xệ ARGB',
            'Bảo hành VIP 1 đổi 1 linh kiện trong 3 tháng đầu'
        ],
        specs: {
            'CPU': 'Intel Core i9-14900KS (24 nhân 32 luồng, up to 6.2GHz)',
            'Mainboard': 'ASUS ROG Maximus Z790 Hero',
            'VGA': 'ASUS ROG Strix GeForce RTX 4090 24GB GDDR6X',
            'RAM': '64GB DDR5 6400MHz Corsair Dominator Titanium',
            'SSD': '2TB PCIe 4.0 NVMe tốc độ 7450MB/s',
            'Nguồn': '1000W 80 Plus Platinum PCIe 5.0'
        },
        description: `
            <p><strong>Titan Ultra Flagship</strong> là cấu hình đầu bảng không thỏa hiệp cho gaming 4K Ray Tracing max setting và đồ họa chuyên sâu.</p>
        `
    },
    {
        id: 'SP13',
        sku: 'TZ-2026-OLED27',
        name: 'Màn Hình ASUS ROG Swift OLED PG27AQDM 27" 240Hz',
        brand: 'ASUS',
        category: 'phu-kien',
        subCategory: 'pk-man-hinh',
        components: ['man-hinh'],
        badge: 'hot',
        flashSale: true,
        price: 18990000,
        oldPrice: 22990000,
        costPrice: 16200000,
        stock: 10,
        rating: 0,
        reviewCount: 0,
        specsSummary: '27 inch 2K QHD WOLED • 240Hz • 0.03ms • G-Sync',
        images: [
            'assets/image/linh-kien/rog_oled27_1.jpg',
            'assets/image/linh-kien/rog_oled27_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Màn hình chuẩn (Fullbox)', extraPrice: 0 },
            { label: 'Kèm Arm nâng màn hình HumanMotion (+850.000₫)', extraPrice: 850000 }
        ],
        gifts: [
            'Tặng Cáp DisplayPort 1.4 bọc dù chuẩn VESA',
            'Miễn phí kiểm tra điểm chết trước khi giao',
            'Bảo hành chính hãng ASUS 36 tháng'
        ],
        specs: {
            'Kích thước & Tấm nền': '26.5 inch Anti-glare WOLED',
            'Độ phân giải': '2560 x 1440 (2K QHD)',
            'Tần số quét & Phản hồi': '240Hz • 0.03ms (GTG)',
            'Độ phủ màu': '99% DCI-P3, Delta E < 2',
            'Công nghệ đồng bộ': 'NVIDIA G-SYNC Compatible, FreeSync Premium',
            'Cổng kết nối': '2x HDMI 2.0, 1x DisplayPort 1.4, USB Hub'
        },
        description: `
            <p><strong>ASUS ROG Swift OLED PG27AQDM</strong> sở hữu tấm nền OLED cho màu đen tuyệt đối và tốc độ phản hồi 0.03ms gần như tức thời.</p>
        `
    },
    {
        id: 'SP14',
        sku: 'TZ-2026-AKKO5075',
        name: 'Bàn Phím Cơ AKKO 5075B Plus Wireless RGB',
        brand: 'AKKO',
        category: 'phu-kien',
        subCategory: 'pk-ban-phim',
        components: ['ban-phim'],
        badge: 'sale',
        flashSale: false,
        price: 1890000,
        oldPrice: 2390000,
        costPrice: 1420000,
        stock: 25,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Layout 75% • Gasket Mount • Hotswap 5 Pin • 3 Mode',
        images: [
            'assets/image/linh-kien/akko_kbd_1.jpg',
            'assets/image/linh-kien/akko_kbd_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'AKKO V3 Cream Yellow Switch (Linear)', extraPrice: 0 },
            { label: 'AKKO V3 Cream Blue Switch (Tactile)', extraPrice: 0 }
        ],
        gifts: [
            'Tặng Keycap PBT bổ sung + Keypuller kim loại',
            'Bảo hành đổi mới 12 tháng chính hãng'
        ],
        specs: {
            'Layout': '75% (82 phím + Núm xoay âm lượng kim loại)',
            'Kết nối': '3 Mode (USB Type-C, Bluetooth 5.0, Wireless 2.4GHz)',
            'Switch & Hotswap': 'AKKO V3 Pro Switch • Hotswap 5 pin',
            'Keycap': 'PBT Double-Shot ASA Profile',
            'Cấu trúc': 'Gasket Mount có sẵn Foam tiêu âm Poron',
            'Pin': '3000mAh'
        },
        description: `
            <p><strong>AKKO 5075B Plus</strong> mang lại cảm giác gõ êm ái, âm thanh trầm ấm nhờ cấu trúc Gasket Mount và foam tiêu âm nhiều lớp.</p>
        `
    },
    {
        id: 'SP15',
        sku: 'TZ-2026-G502X',
        name: 'Chuột Gaming Logitech G502 X Plus Lightspeed',
        brand: 'Logitech',
        category: 'phu-kien',
        subCategory: 'pk-chuot',
        components: ['chuot'],
        badge: 'new',
        flashSale: false,
        price: 3290000,
        oldPrice: 3890000,
        costPrice: 2650000,
        stock: 18,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Cảm biến HERO 25K • Lightforce Switch • Lightspeed RGB',
        images: [
            'assets/image/linh-kien/g502_mouse_1.jpg',
            'assets/image/linh-kien/g502_mouse_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Màu Đen (Black)', extraPrice: 0 },
            { label: 'Màu Trắng (White)', extraPrice: 0 }
        ],
        gifts: [
            'Tặng Bàn di chuột Logitech G240 Cloth',
            'Bảo hành chính hãng Logitech 24 tháng'
        ],
        specs: {
            'Cảm biến': 'HERO 25K (100 - 25.600 DPI)',
            'Switch': 'Lightforce Hybrid Optical-Mechanical',
            'Kết nối': 'Không dây LIGHTSPEED siêu nhanh / USB-C',
            'Số nút lập trình': '13 nút tùy biến qua G HUB',
            'Thời lượng pin': 'Lên đến 130 giờ (tắt RGB)',
            'Trọng lượng': '106 g'
        },
        description: `
            <p><strong>Logitech G502 X Plus</strong> nâng cấp huyền thoại G502 với switch quang-cơ Lightforce bền bỉ và trọng lượng nhẹ hơn đáng kể.</p>
        `
    },
    {
        id: 'SP16',
        sku: 'TZ-2026-CLOUD3',
        name: 'Tai Nghe Gaming HyperX Cloud III Wireless',
        brand: 'HyperX',
        category: 'phu-kien',
        subCategory: 'pk-tai-nghe',
        components: ['tai-nghe'],
        badge: 'sale',
        flashSale: false,
        price: 3490000,
        oldPrice: 4190000,
        costPrice: 2790000,
        stock: 20,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Pin 120 giờ • Driver 53mm • DTS Headphone:X Spatial',
        images: [
            'assets/image/linh-kien/hyperx_audio_1.jpg',
            'assets/image/linh-kien/hyperx_audio_2.jpg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Phiên bản Đen - Đỏ (Signature)', extraPrice: 0 },
            { label: 'Phiên bản Đen Tuyền (All Black)', extraPrice: 0 }
        ],
        gifts: [
            'Tặng Giá treo tai nghe HyperX để bàn',
            'Bảo hành chính hãng 24 tháng'
        ],
        specs: {
            'Driver': '53mm Neodymium góc nghiêng công thái học',
            'Âm thanh không gian': 'DTS Headphone:X Spatial Audio',
            'Microphone': 'Mic tháo rời 10mm khử ồn, có đèn LED báo tắt tiếng',
            'Kết nối': 'Wireless 2.4GHz USB-C / USB-A Dongle',
            'Thời lượng pin': 'Lên tới 120 giờ sử dụng liên tục',
            'Đệm tai': 'Memory Foam bọc da êm ái'
        },
        description: `
            <p><strong>HyperX Cloud III Wireless</strong> nổi bật với thời lượng pin kỷ lục 120 giờ cùng độ thoải mái đặc trưng cho các phiên chơi game dài.</p>
        `
    },
    {
        id: 'SP17',
        sku: 'TZ-2026-PC-OFFICES1',
        name: 'PC Văn Phòng T-ZONE Office S1 (i5-14400 / 16GB / 512GB)',
        brand: 'ASUS',
        category: 'pc',
        subCategory: 'pc-office',
        components: ['cpu-intel'],
        badge: 'sale',
        flashSale: false,
        price: 11490000,
        oldPrice: 12990000,
        costPrice: 9200000,
        stock: 22,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'i5-14400 • 16GB DDR4 • 512GB NVMe • B760M',
        images: [
            'assets/image/pc/pc_office_1.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (16GB / 512GB SSD)', extraPrice: 0 },
            { label: 'Nâng cấp 32GB RAM / 1TB SSD (+2.100.000₫)', extraPrice: 2100000 }
        ],
        gifts: [
            'Tặng Bộ bàn phím chuột văn phòng Logitech MK120',
            'Cài đặt sẵn Windows 11 Pro & Office bản quyền dùng thử',
            'Bảo hành tận nơi doanh nghiệp 24 tháng'
        ],
        specs: {
            'Vi xử lý (CPU)': 'Intel Core i5-14400 (10 nhân 16 luồng, up to 4.7GHz)',
            'Bo mạch chủ': 'ASUS PRIME B760M-K D4 chính hãng',
            'RAM': '16GB DDR4 3200MHz',
            'Ổ cứng': '512GB SSD M.2 PCIe 4.0 NVMe',
            'Nguồn (PSU)': '550W 80 Plus Bronze vận hành êm ái',
            'Vỏ case': 'Mini Tower tối giản chuẩn doanh nghiệp'
        },
        description: `
            <p><strong>PC Văn Phòng T-ZONE Office S1</strong> được lắp ráp đồng bộ, chạy êm và tiết kiệm điện cho kế toán, văn phòng và học tập.</p>
        `
    },
    {
        id: 'SP18',
        sku: 'TZ-2026-CPU-U7265K',
        name: 'CPU Intel Core Ultra 7 265K (20 Nhân / Up to 5.5GHz)',
        brand: 'Intel',
        category: 'linh-kien',
        subCategory: 'lk-cpu',
        components: ['cpu-intel'],
        badge: 'new',
        flashSale: false,
        price: 10990000,
        oldPrice: 11890000,
        costPrice: 9300000,
        stock: 18,
        rating: 0,
        reviewCount: 0,
        specsSummary: '20 Nhân (8P+12E) • Socket LGA1851 • NPU AI 13 TOPS',
        images: [
            'assets/image/linh-kien/cpu_intel_ultra.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Full Box Chính Hãng (Không kèm tản)', extraPrice: 0 }
        ],
        gifts: [
            'Miễn phí tra keo tản nhiệt cao cấp khi lắp đặt tại T-ZONE',
            'Bảo hành chính hãng Intel 36 tháng'
        ],
        specs: {
            'Dòng CPU': 'Intel Core Ultra 7 Desktop Series 2',
            'Số nhân / luồng': '20 nhân (8 P-core + 12 E-core) / 20 luồng',
            'Xung nhịp Turbo': 'Tối đa 5.5 GHz',
            'Bộ nhớ đệm': '30MB L3 Smart Cache',
            'Socket': 'LGA 1851 • Hỗ trợ DDR5 & PCIe 5.0',
            'Tích hợp AI': 'Intel AI Boost NPU 13 TOPS'
        },
        description: `
            <p><strong>Intel Core Ultra 7 265K</strong> mang lại hiệu năng đơn nhân/đa nhân vượt trội cùng khả năng kiểm soát nhiệt độ ấn tượng cho PC Gaming & AI.</p>
        `
    },
    {
        id: 'SP19',
        sku: 'TZ-2026-MAIN-Z790A',
        name: 'Mainboard ASUS ROG STRIX Z790-A GAMING WIFI II',
        brand: 'ASUS',
        category: 'linh-kien',
        subCategory: 'lk-main',
        components: ['mainboard'],
        badge: 'hot',
        flashSale: false,
        price: 8990000,
        oldPrice: 9990000,
        costPrice: 7400000,
        stock: 12,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'LGA 1700 • DDR5 • 5x M.2 • WiFi 7 • 16+1+2 Phase VRM',
        images: [
            'assets/image/linh-kien/main_z790.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Bản ATX WiFi 7 Chính hãng', extraPrice: 0 }
        ],
        gifts: [
            'Miễn phí cập nhật BIOS mới nhất tại cửa hàng',
            'Bảo hành chính hãng ASUS 36 tháng'
        ],
        specs: {
            'Socket & Chipset': 'Intel LGA 1700 • Chipset Z790 ATX',
            'RAM hỗ trợ': '4x DDR5 DIMM tối đa 192GB (8000+ MT/s OC)',
            'Khe mở rộng': '1x PCIe 5.0 x16 SafeSlot • 5x M.2 NVMe',
            'Kết nối mạng': 'WiFi 7 • Ethernet Intel 2.5Gb',
            'Cấp nguồn': '16+1+2 Power Stages 70A cực mát'
        },
        description: `
            <p><strong>ASUS ROG STRIX Z790-A GAMING WIFI II</strong> sở hữu giáp tản nhiệt trắng bạc cao cấp, sẵn sàng cân tốt i7/i9 ép xung.</p>
        `
    },
    {
        id: 'SP20',
        sku: 'TZ-2026-RAM-COR32',
        name: 'RAM Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz',
        brand: 'Corsair',
        category: 'linh-kien',
        subCategory: 'lk-ram',
        components: ['ram'],
        badge: 'sale',
        flashSale: true,
        price: 3490000,
        oldPrice: 3990000,
        costPrice: 2800000,
        stock: 30,
        rating: 0,
        reviewCount: 0,
        specsSummary: '32GB (2x16GB) DDR5 • Bus 6000MHz • CL30 • iCUE RGB',
        images: [
            'assets/image/linh-kien/ram_ddr5.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Kit 32GB (2x16GB) 6000MHz Đen RGB', extraPrice: 0 },
            { label: 'Kit 64GB (2x32GB) 6000MHz (+3.200.000₫)', extraPrice: 3200000 }
        ],
        gifts: [
            'Hỗ trợ lắp đặt & bật XMP/EXPO miễn phí',
            'Bảo hành chính hãng 36 tháng'
        ],
        specs: {
            'Dung lượng': '32GB (2 thanh 16GB Dual-Channel)',
            'Chuẩn bộ nhớ': 'DDR5 6000MT/s',
            'Độ trễ (CAS)': 'CL30-36-36-76',
            'Ép xung': 'Intel XMP 3.0 & AMD EXPO',
            'LED RGB': '10 vùng LED RGB tùy chỉnh qua Corsair iCUE'
        },
        description: `
            <p><strong>Corsair Vengeance RGB DDR5 32GB 6000MHz</strong> mang đến băng thông cao cho Gaming, Premiere, After Effects và đa nhiệm mượt mà.</p>
        `
    },
    {
        id: 'SP21',
        sku: 'TZ-2026-VGA-4070S',
        name: 'Card Màn Hình MSI GeForce RTX 4070 SUPER 12GB GAMING X SLIM',
        brand: 'MSI',
        category: 'linh-kien',
        subCategory: 'lk-vga',
        components: ['gpu-rtx'],
        badge: 'hot',
        flashSale: false,
        price: 18490000,
        oldPrice: 20490000,
        costPrice: 15800000,
        stock: 9,
        rating: 0,
        reviewCount: 0,
        specsSummary: '12GB GDDR6X • 7168 CUDA Cores • DLSS 3.5 • 3 Fan Tri Frozr 3',
        images: [
            'assets/image/linh-kien/vga_rtx4070s.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'MSI Gaming X Slim 12GB OC', extraPrice: 0 }
        ],
        gifts: [
            'Tặng Giá đỡ VGA chống xệ MSI chính hãng',
            'Tặng dây nguồn 12VHPWR 16-pin chuẩn ATX 3.0',
            'Bảo hành 36 tháng chính hãng'
        ],
        specs: {
            'GPU': 'NVIDIA GeForce RTX 4070 SUPER (Ada Lovelace)',
            'VRAM': '12GB GDDR6X 192-bit',
            'Nhân CUDA': '7168 nhân • Hỗ trợ Ray Tracing & DLSS 3.5',
            'Hệ thống tản nhiệt': 'TRI FROZR 3 với 3 quạt TORX Fan 5.0',
            'Nguồn khuyến nghị': '650W trở lên'
        },
        description: `
            <p><strong>MSI RTX 4070 SUPER GAMING X SLIM</strong> là chiếc VGA tối ưu nhất cho màn hình 2K 144Hz–240Hz và render AI Stable Diffusion, Blender.</p>
        `
    },
    {
        id: 'SP22',
        sku: 'TZ-2026-SSD-990PRO2T',
        name: 'Ổ Cứng SSD Samsung 990 PRO 2TB M.2 PCIe 4.0 NVMe',
        brand: 'Samsung',
        category: 'linh-kien',
        subCategory: 'lk-ssd',
        components: ['ssd'],
        badge: 'hot',
        flashSale: true,
        price: 4590000,
        oldPrice: 5290000,
        costPrice: 3800000,
        stock: 25,
        rating: 0,
        reviewCount: 0,
        specsSummary: '2TB NVMe Gen4 • Đọc 7450MB/s • Ghi 6900MB/s',
        images: [
            'assets/image/linh-kien/ssd_990pro.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Dung lượng 2TB PCIe 4.0', extraPrice: 0 },
            { label: 'Bản kèm tản nhiệt Heatsink PS5/PC (+350.000₫)', extraPrice: 350000 }
        ],
        gifts: [
            'Miễn phí sao lưu chuyển hệ điều hành từ ổ cũ sang SSD mới',
            'Bảo hành chính hãng 60 tháng'
        ],
        specs: {
            'Dung lượng': '2TB M.2 2280',
            'Giao tiếp': 'PCIe Gen 4.0 x4, NVMe 2.0',
            'Tốc độ đọc tuần tự': 'Lên tới 7.450 MB/s',
            'Tốc độ ghi tuần tự': 'Lên tới 6.900 MB/s',
            'Độ bền (TBW)': '1.200 TBW'
        },
        description: `
            <p><strong>Samsung 990 PRO 2TB</strong> đạt ngưỡng tốc độ tối đa của chuẩn PCIe Gen4, load game nặng và dựng video 4K tức thì.</p>
        `
    },
    {
        id: 'SP23',
        sku: 'TZ-2026-PSU-RM850E',
        name: 'Nguồn Máy Tính Corsair RM850e 850W 80 Plus Gold ATX 3.0',
        brand: 'Corsair',
        category: 'linh-kien',
        subCategory: 'lk-psu',
        components: ['psu'],
        badge: 'new',
        flashSale: false,
        price: 3290000,
        oldPrice: 3690000,
        costPrice: 2650000,
        stock: 19,
        rating: 0,
        reviewCount: 0,
        specsSummary: '850W • 80 Plus Gold • Full Modular • PCIe 5.0 12VHPWR',
        images: [
            'assets/image/linh-kien/psu_rm850e.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Corsair RM850e 850W Full Modular', extraPrice: 0 }
        ],
        gifts: [
            'Tặng kèm dây nguồn 12VHPWR PCIe 5.0 zin',
            'Bảo hành chính hãng 84 tháng (7 năm)'
        ],
        specs: {
            'Công suất thực': '850W',
            'Hiệu suất': '80 PLUS Gold (>90%)',
            'Chuẩn nguồn': 'ATX 3.0 • PCIe 5.0 Ready',
            'Cáp nguồn': 'Full Modular dễ đi dây gọn gàng',
            'Quạt làm mát': '120mm Rifle Bearing hỗ trợ Zero RPM'
        },
        description: `
            <p><strong>Corsair RM850e</strong> cung cấp nguồn điện sạch ổn định, chuẩn ATX 3.0 kéo mượt các card RTX 4070 Super đến RTX 4080 Super.</p>
        `
    },
    {
        id: 'SP24',
        sku: 'TZ-2026-PRINTER-L2366',
        name: 'Máy In Laser Trắng Đen Brother HL-L2366DW WiFi Duplex',
        brand: 'Brother',
        category: 'phu-kien',
        subCategory: 'pk-may-in',
        components: ['may-in'],
        badge: 'sale',
        flashSale: false,
        price: 4190000,
        oldPrice: 4690000,
        costPrice: 3450000,
        stock: 14,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'In Laser 30 trang/phút • Đảo mặt tự động • WiFi / LAN',
        images: [
            'assets/image/linh-kien/printer_brother.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Máy in kèm hộp mực chính hãng', extraPrice: 0 },
            { label: 'Kèm thêm 1 hộp mực TN-2385 dự phòng (+490.000₫)', extraPrice: 490000 }
        ],
        gifts: [
            'Tặng cáp USB 2.0 bọc lưới chống nhiễu',
            'Hỗ trợ cài driver & chia sẻ in WiFi văn phòng từ xa miễn phí',
            'Bảo hành chính hãng Brother 24 tháng'
        ],
        specs: {
            'Loại máy in': 'Máy in Laser đen trắng',
            'Tốc độ in': '30 trang/phút (A4) • In 2 mặt tự động (Duplex)',
            'Độ phân giải': '2400 x 600 dpi sắc nét',
            'Kết nối': 'WiFi không dây, LAN RJ45, USB 2.0',
            'Hộp mực tiêu chuẩn': 'Brother TN-2385 (~2.600 trang)'
        },
        description: `
            <p><strong>Brother HL-L2366DW</strong> bền bỉ, tốc độ cao, in 2 mặt tự động và in trực tiếp qua WiFi từ laptop lẫn điện thoại.</p>
        `
    }
];

const VOUCHERS_DATA = [
    {
        code: 'T-ZONE500',
        title: 'Giảm 500.000₫ cho đơn từ 15 triệu',
        type: 'fixed',
        value: 500000,
        minOrder: 15000000,
        maxDiscount: 500000
    },
    {
        code: 'GAMING10',
        title: 'Giảm 10% (tối đa 2 triệu) cho đơn từ 10 triệu',
        type: 'percent',
        value: 10,
        minOrder: 10000000,
        maxDiscount: 2000000
    },
    {
        code: 'SINHVIEN500',
        title: 'Ưu đãi Sinh viên: Giảm 500.000₫ đơn từ 10 triệu',
        type: 'fixed',
        value: 500000,
        minOrder: 10000000,
        maxDiscount: 500000
    },
    {
        code: 'FREESHIP',
        title: 'Miễn phí vận chuyển (giảm 50.000₫ phí ship)',
        type: 'shipping',
        value: 50000,
        minOrder: 0,
        maxDiscount: 50000
    }
];

/* Tài khoản mẫu chỉ lưu Salt + Hash Salted-SHA256 (1000 vòng) - KHÔNG lưu mật khẩu gốc */
const SEED_USERS = [
    {
        id: 'USR-ADMIN-01',
        fullName: 'Quản Trị Viên T-ZONE',
        email: 'admin@t-zone.vn',
        phone: '0369418837',
        role: 'admin',
        status: 'active',
        hashAlgorithm: 'Salted-SHA256-1000x',
        passwordSalt: 'tz2026adm9f4e2a1b8c7d6e5f0a1b2c3d',
        passwordHash: '4ba42b439d088ea98a76be0682d41e1ae60580df5fb514de76286613cd385103',
        mustChangePassword: false,
        resetRequestedAt: null,
        createdAt: '2026-01-05T08:00:00.000Z'
    },
    {
        id: 'USR-CUST-01',
        fullName: 'Nguyễn Minh Khang',
        email: 'khachhang@t-zone.vn',
        phone: '0909123456',
        role: 'user',
        status: 'active',
        hashAlgorithm: 'Salted-SHA256-1000x',
        passwordSalt: 'tz2026usr4c8d1e2f9a0b3c4d5e6f7a8b',
        passwordHash: 'e1369303b75832cd914ecbea0e97d5ecc7de217701bd26e05d4adead40c85c90',
        mustChangePassword: false,
        resetRequestedAt: null,
        createdAt: '2026-02-14T09:30:00.000Z'
    }
];

/* Đơn hàng lịch sử theo từng tháng trong năm 2026 để thống kê doanh thu & sản phẩm đã bán.
   Các đánh giá sản phẩm chỉ được tạo từ tương tác thật của người dùng đã đăng nhập & mua hàng. */
const SEED_ORDERS = [
    {
        id: 'TZ260101',
        userId: null,
        customerName: 'Trần Quốc Bảo',
        customerPhone: '0912345601',
        customerEmail: 'baotran@example.com',
        shippingAddress: '45 Lê Lợi, Q.1, TP.HCM',
        paymentMethod: 'QR',
        voucherCode: 'T-ZONE500',
        discountAmount: 500000,
        shippingFee: 0,
        subtotal: 69990000,
        totalAmount: 69490000,
        status: 'completed',
        createdAt: '2026-01-18T10:15:00.000Z',
        items: [
            { productId: 'SP01', sku: 'TZ-2026-SCAR16', productName: 'Laptop Gaming ASUS ROG Strix SCAR 16 (2026)', configLabel: 'Tiêu chuẩn (32GB / 1TB SSD)', unitPrice: 69990000, costPrice: 61500000, qty: 1, image: 'assets/image/laptop/scar16_1.jpg' }
        ]
    },
    {
        id: 'TZ260204',
        userId: null,
        customerName: 'Phạm Hải Đăng',
        customerPhone: '0912345602',
        customerEmail: 'haidang@example.com',
        shippingAddress: '12 Nguyễn Văn Cừ, Trà Vinh',
        paymentMethod: 'COD',
        voucherCode: '',
        discountAmount: 0,
        shippingFee: 0,
        subtotal: 42990000,
        totalAmount: 42990000,
        status: 'completed',
        createdAt: '2026-02-12T14:20:00.000Z',
        items: [
            { productId: 'SP02', sku: 'TZ-2026-LEGION5', productName: 'Laptop Lenovo Legion Pro 5 16IRX9', configLabel: 'Tiêu chuẩn (32GB / 1TB SSD)', unitPrice: 42990000, costPrice: 37500000, qty: 1, image: 'assets/image/laptop/legion5_1.jpg' }
        ]
    },
    {
        id: 'TZ260309',
        userId: null,
        customerName: 'Lê Thanh Tú',
        customerPhone: '0912345603',
        customerEmail: 'thanhtu@example.com',
        shippingAddress: '88 Cách Mạng Tháng 8, Q.3, TP.HCM',
        paymentMethod: 'CARD',
        voucherCode: 'GAMING10',
        discountAmount: 2000000,
        shippingFee: 0,
        subtotal: 52990000,
        totalAmount: 50990000,
        status: 'completed',
        createdAt: '2026-03-21T09:40:00.000Z',
        items: [
            { productId: 'SP11', sku: 'TZ-2026-PC-CREATOR', productName: 'PC Đồ Hoạ Creator Master AI (Ryzen 9 / RTX 4080 Super)', configLabel: 'Tiêu chuẩn (64GB DDR5 / 2TB)', unitPrice: 52990000, costPrice: 45800000, qty: 1, image: 'assets/image/pc/creator_master_1.jpg' }
        ]
    },
    {
        id: 'TZ260412',
        userId: null,
        customerName: 'Võ Ngọc Hân',
        customerPhone: '0912345604',
        customerEmail: 'ngochan@example.com',
        shippingAddress: '204 Pasteur, Q.3, TP.HCM',
        paymentMethod: 'QR',
        voucherCode: '',
        discountAmount: 0,
        shippingFee: 0,
        subtotal: 50880000,
        totalAmount: 50880000,
        status: 'completed',
        createdAt: '2026-04-15T16:10:00.000Z',
        items: [
            { productId: 'SP05', sku: 'TZ-2026-MBP14', productName: 'Apple MacBook Pro 14 inch M3 Pro (18GB / 512GB)', configLabel: 'M3 Pro 18GB / 512GB', unitPrice: 48990000, costPrice: 43200000, qty: 1, image: 'assets/image/laptop/macbook14_1.jpg' },
            { productId: 'SP14', sku: 'TZ-2026-AKKO5075', productName: 'Bàn Phím Cơ AKKO 5075B Plus Wireless RGB', configLabel: 'AKKO V3 Cream Yellow Switch (Linear)', unitPrice: 1890000, costPrice: 1420000, qty: 1, image: 'assets/image/linh-kien/akko_kbd_1.jpg' }
        ]
    },
    {
        id: 'TZ260507',
        userId: null,
        customerName: 'Hoàng Gia Huy',
        customerPhone: '0912345605',
        customerEmail: 'giahuy@example.com',
        shippingAddress: '77 Nguyễn Thiện Thành, TP. Trà Vinh',
        paymentMethod: 'INSTALLMENT',
        voucherCode: '',
        discountAmount: 0,
        shippingFee: 0,
        subtotal: 89990000,
        totalAmount: 89990000,
        status: 'completed',
        createdAt: '2026-05-09T11:30:00.000Z',
        items: [
            { productId: 'SP12', sku: 'TZ-2026-PC-TITAN', productName: 'PC Gaming Titan Ultra Flagship RTX 4090', configLabel: 'Tiêu chuẩn (64GB / 2TB)', unitPrice: 89990000, costPrice: 78500000, qty: 1, image: 'assets/image/pc/titan_ultra_1.jpg' }
        ]
    },
    {
        id: 'TZ260615',
        userId: null,
        customerName: 'Đặng Tuấn Kiệt',
        customerPhone: '0912345606',
        customerEmail: 'tuankiet@example.com',
        shippingAddress: '312 Võ Văn Tần, Q.3, TP.HCM',
        paymentMethod: 'QR',
        voucherCode: 'T-ZONE500',
        discountAmount: 500000,
        shippingFee: 0,
        subtotal: 54980000,
        totalAmount: 54480000,
        status: 'completed',
        createdAt: '2026-06-22T15:05:00.000Z',
        items: [
            { productId: 'SP10', sku: 'TZ-2026-PC-DRAGON', productName: 'PC Gaming MSI Dragon Fire RTX 4070 Super', configLabel: 'Tiêu chuẩn (32GB DDR5 / 1TB)', unitPrice: 34990000, costPrice: 30100000, qty: 1, image: 'assets/image/pc/dragon_fire_1.jpg' },
            { productId: 'SP09', sku: 'TZ-2026-PC-BATTLE', productName: 'PC Gaming T-ZONE Battle Pro RTX 4060', configLabel: 'Tiêu chuẩn (16GB / 500GB SSD)', unitPrice: 19990000, costPrice: 16800000, qty: 1, image: 'assets/image/pc/battle_pro_1.jpg' }
        ]
    },
    {
        id: 'TZ260711',
        userId: null,
        customerName: 'Bùi Thu Thảo',
        customerPhone: '0912345607',
        customerEmail: 'thuthao@example.com',
        shippingAddress: '19 Phạm Ngũ Lão, Trà Vinh',
        paymentMethod: 'COD',
        voucherCode: '',
        discountAmount: 0,
        shippingFee: 0,
        subtotal: 49480000,
        totalAmount: 49480000,
        status: 'completed',
        createdAt: '2026-07-19T13:45:00.000Z',
        items: [
            { productId: 'SP07', sku: 'TZ-2026-ZENBOOK14', productName: 'Laptop ASUS Zenbook 14 OLED AI (UX3405)', configLabel: 'Core Ultra 7 / 16GB / 1TB', unitPrice: 26490000, costPrice: 22900000, qty: 1, image: 'assets/image/laptop/zenbook14_1.jpg' },
            { productId: 'SP08', sku: 'TZ-2026-ENVY360', productName: 'Laptop HP Envy x360 14 2-in-1 AI', configLabel: 'Tiêu chuẩn (16GB / 512GB)', unitPrice: 22990000, costPrice: 19600000, qty: 1, image: 'assets/image/laptop/envy360_1.jpg' }
        ]
    },
    {
        id: 'TZ260820',
        userId: null,
        customerName: 'Ngô Minh Đức',
        customerPhone: '0912345608',
        customerEmail: 'minhduc@example.com',
        shippingAddress: '101 Hai Bà Trưng, Q.1, TP.HCM',
        paymentMethod: 'CARD',
        voucherCode: 'T-ZONE500',
        discountAmount: 500000,
        shippingFee: 0,
        subtotal: 66490000,
        totalAmount: 65990000,
        status: 'completed',
        createdAt: '2026-08-25T17:10:00.000Z',
        items: [
            { productId: 'SP06', sku: 'TZ-2026-XPS15', productName: 'Laptop Dell XPS 15 9530 OLED Touch', configLabel: 'Tiêu chuẩn (16GB / 1TB SSD)', unitPrice: 44500000, costPrice: 38900000, qty: 1, image: 'assets/image/laptop/xps15_1.jpg' },
            { productId: 'SP04', sku: 'TZ-2026-KATANA15', productName: 'Laptop Gaming MSI Katana 15 B13VEK', configLabel: 'Tiêu chuẩn (16GB / 512GB)', unitPrice: 21990000, costPrice: 18900000, qty: 1, image: 'assets/image/laptop/katana15_1.jpg' }
        ]
    },
    {
        id: 'TZ260914',
        userId: null,
        customerName: 'Trương Hoàng Long',
        customerPhone: '0912345609',
        customerEmail: 'hoanglong@example.com',
        shippingAddress: '64 Trần Phú, Trà Vinh',
        paymentMethod: 'QR',
        voucherCode: '',
        discountAmount: 0,
        shippingFee: 0,
        subtotal: 25770000,
        totalAmount: 25770000,
        status: 'completed',
        createdAt: '2026-09-14T10:00:00.000Z',
        items: [
            { productId: 'SP13', sku: 'TZ-2026-OLED27', productName: 'Màn Hình ASUS ROG Swift OLED PG27AQDM 27" 240Hz', configLabel: 'Màn hình chuẩn (Fullbox)', unitPrice: 18990000, costPrice: 16200000, qty: 1, image: 'assets/image/linh-kien/rog_oled27_1.jpg' },
            { productId: 'SP15', sku: 'TZ-2026-G502X', productName: 'Chuột Gaming Logitech G502 X Plus Lightspeed', configLabel: 'Màu Đen (Black)', unitPrice: 3290000, costPrice: 2650000, qty: 1, image: 'assets/image/linh-kien/g502_mouse_1.jpg' },
            { productId: 'SP16', sku: 'TZ-2026-CLOUD3', productName: 'Tai Nghe Gaming HyperX Cloud III Wireless', configLabel: 'Phiên bản Đen - Đỏ (Signature)', unitPrice: 3490000, costPrice: 2790000, qty: 1, image: 'assets/image/linh-kien/hyperx_audio_1.jpg' }
        ]
    },
    {
        id: 'TZ261018',
        userId: 'USR-CUST-01',
        customerName: 'Nguyễn Minh Khang',
        customerPhone: '0909123456',
        customerEmail: 'khachhang@t-zone.vn',
        shippingAddress: 'P5 Nguyễn Thiện Thành, TP. Trà Vinh',
        paymentMethod: 'QR',
        voucherCode: 'SINHVIEN500',
        discountAmount: 500000,
        shippingFee: 0,
        subtotal: 26880000,
        totalAmount: 26380000,
        status: 'completed',
        createdAt: '2026-10-18T09:15:00.000Z',
        items: [
            { productId: 'SP03', sku: 'TZ-2026-NITRO16', productName: 'Laptop Gaming Acer Nitro 16 Phoenix', configLabel: 'Tiêu chuẩn (16GB / 512GB)', unitPrice: 24990000, costPrice: 21400000, qty: 1, image: 'assets/image/laptop/nitro16_1.jpg' },
            { productId: 'SP14', sku: 'TZ-2026-AKKO5075', productName: 'Bàn Phím Cơ AKKO 5075B Plus Wireless RGB', configLabel: 'AKKO V3 Cream Yellow Switch (Linear)', unitPrice: 1890000, costPrice: 1420000, qty: 1, image: 'assets/image/linh-kien/akko_kbd_1.jpg' }
        ]
    },
    {
        id: 'TZ261105',
        userId: null,
        customerName: 'Lý Gia Bảo',
        customerPhone: '0912345611',
        customerEmail: 'giabao@example.com',
        shippingAddress: '250 Điện Biên Phủ, Q. Bình Thạnh, TP.HCM',
        paymentMethod: 'COD',
        voucherCode: '',
        discountAmount: 0,
        shippingFee: 0,
        subtotal: 34990000,
        totalAmount: 34990000,
        status: 'completed',
        createdAt: '2026-11-05T15:30:00.000Z',
        items: [
            { productId: 'SP10', sku: 'TZ-2026-PC-DRAGON', productName: 'PC Gaming MSI Dragon Fire RTX 4070 Super', configLabel: 'Tiêu chuẩn (32GB DDR5 / 1TB)', unitPrice: 34990000, costPrice: 30100000, qty: 1, image: 'assets/image/pc/dragon_fire_1.jpg' }
        ]
    }
];

const ARTICLES_DATA = [
    {
        id: 'ART01',
        tag: 'Câu chuyện thương hiệu',
        date: '10/11/2026',
        readTime: '4 phút đọc',
        title: 'Hành trình xây dựng hệ sinh thái T-ZONE – Chuẩn mực công nghệ Việt',
        image: 'assets/image/banners/banner-hero.jpg',
        excerpt: 'Từ một cửa hàng lắp ráp PC chuyên sâu tại Trà Vinh đến hệ thống showroom trải nghiệm laptop AI, gaming và linh kiện chính hãng hàng đầu.',
        content: `
            <p>Được thành lập với khát vọng mang công nghệ phần cứng chuẩn chính hãng đến gần hơn với sinh viên, lập trình viên và game thủ Việt Nam, <strong>T-ZONE</strong> luôn đặt sự minh bạch về nguồn gốc linh kiện và chất lượng hậu mãi lên hàng đầu.</p>
            <p>Tại mỗi showroom T-ZONE, khách hàng không chỉ mua một thiết bị điện tử mà còn được trực tiếp trải nghiệm hiệu năng thực tế trên các dàn máy demo cấu hình cao từ NVIDIA RTX 40 Series đến Intel Core Ultra &amp; Apple M3 Pro.</p>
            <ul>
                <li><strong>100% chính hãng:</strong> Đầy đủ hóa đơn VAT, tem niêm phong và bảo hành từ hãng.</li>
                <li><strong>Kỹ thuật viên tận tâm:</strong> Tư vấn đúng nhu cầu học tập, làm việc, render 3D hoặc eSports, không vẽ cấu hình dư thừa.</li>
                <li><strong>Hỗ trợ trọn đời máy:</strong> Miễn phí vệ sinh tản nhiệt, tra keo cao cấp và cài đặt phần mềm cơ bản.</li>
            </ul>
        `
    },
    {
        id: 'ART02',
        tag: 'Quy trình kỹ thuật',
        date: '04/11/2026',
        readTime: '3 phút đọc',
        title: 'Quy trình Build PC 7 bước & kiểm định Stress-Test 24h tại T-ZONE',
        image: 'assets/image/pc/titan_ultra_1.jpg',
        excerpt: 'Mỗi bộ PC Gaming & Đồ họa xuất xưởng tại T-ZONE đều trải qua kiểm tra nhiệt độ, độ ổn định nguồn điện và đi dây thẩm mỹ.',
        content: `
            <p>Một bộ máy tính mạnh mẽ cần sự đồng bộ tuyệt đối giữa CPU, bo mạch chủ, bộ nhớ RAM và hệ thống tản nhiệt.</p>
            <p>Kỹ thuật viên T-ZONE thực hiện nghiêm ngặt quy trình 7 bước: Kiểm tra linh kiện nguyên seal &rarr; Lắp ráp chống tĩnh điện &rarr; Đi dây giấu cáp gọn gàng &rarr; Cập nhật BIOS mới nhất &rarr; Cài đặt Driver chuẩn hãng &rarr; Chạy Stress-Test FurMark/Cinebench liên tục &rarr; Bàn giao và hướng dẫn sử dụng tận nhà.</p>
        `
    },
    {
        id: 'ART03',
        tag: 'Cẩm nang chọn máy',
        date: '28/10/2026',
        readTime: '5 phút đọc',
        title: 'Nên chọn Laptop Gaming hay Laptop Văn Phòng tích hợp AI trong năm 2026?',
        image: 'assets/image/laptop/zenbook14_1.jpg',
        excerpt: 'Phân tích ưu nhược điểm giữa chip đồ họa rời RTX 40 Series và thế hệ laptop mỏng nhẹ trang bị NPU Intel Core Ultra / Ryzen AI.',
        content: `
            <p>Nếu bạn là sinh viên ngành Công nghệ thông tin, Kiến trúc, Dựng phim hoặc thường xuyên chơi game AAA, dòng <strong>Laptop Gaming</strong> với GPU rời RTX 4050/4070 cùng hệ thống tản nhiệt kép là lựa chọn tối ưu.</p>
            <p>Ngược lại, nếu công việc ưu tiên tính di động cao, pin cả ngày 12–18 giờ và màn hình OLED chuẩn màu, các dòng <strong>Laptop Văn phòng AI</strong> như ASUS Zenbook 14 OLED hay MacBook Pro M3 Pro sẽ mang lại trải nghiệm vượt trội.</p>
        `
    },
    {
        id: 'ART04',
        tag: 'Chính sách khách hàng',
        date: '15/10/2026',
        readTime: '3 phút đọc',
        title: 'Đặc quyền bảo hành tận nơi 24 tháng & 1 đổi 1 trong 30 ngày tại T-ZONE',
        image: 'assets/image/banners/banner-promo2.jpg',
        excerpt: 'An tâm tuyệt đối khi mua sắm với chính sách đổi mới siêu tốc, hỗ trợ máy mượn trong thời gian bảo hành và trả góp 0%.',
        content: `
            <p>T-ZONE cam kết bảo vệ quyền lợi người mua hàng tối đa: mọi lỗi phần cứng phát sinh từ nhà sản xuất trong 30 ngày đầu đều được đổi ngay sản phẩm mới tương đương.</p>
            <p>Ngoài ra, khách hàng tại TP.HCM và Trà Vinh được hỗ trợ kỹ thuật viên đến kiểm tra bảo hành tận nơi hoàn toàn miễn phí.</p>
        `
    }
];

const FAQ_DATA = [
    {
        question: 'Thời gian giao hàng tại T-ZONE mất bao lâu?',
        answer: 'Đối với khu vực nội thành TP. Trà Vinh và TP.HCM, T-ZONE giao hàng hỏa tốc trong vòng 2 giờ. Các tỉnh thành khác trên toàn quốc nhận hàng sau 1 – 3 ngày làm việc và được miễn phí vận chuyển với đơn hàng từ 5.000.000₫.'
    },
    {
        question: 'Tôi có được kiểm tra máy và cấu hình trước khi thanh toán COD không?',
        answer: 'Có. Với mọi đơn hàng COD, bạn hoàn toàn được mở hộp kiểm tra ngoại quan, tem niêm phong, đúng mã sản phẩm và phụ kiện đi kèm trước khi thanh toán cho đơn vị vận chuyển.'
    },
    {
        question: 'Chính sách bảo hành 1 đổi 1 trong 30 ngày được áp dụng như thế nào?',
        answer: 'Nếu sản phẩm phát sinh lỗi kỹ thuật phần cứng từ nhà sản xuất trong 30 ngày đầu kể từ ngày mua (còn đầy đủ hộp và không rơi vỡ, vào nước), T-ZONE đổi ngay sản phẩm mới cùng loại hoặc hoàn tiền 100% nếu hết hàng.'
    },
    {
        question: 'Build PC tại T-ZONE có được cài đặt sẵn Windows và phần mềm không?',
        answer: 'Toàn bộ PC lắp ráp tại T-ZONE đều được miễn phí đi dây thẩm mỹ, cài đặt hệ điều hành, cập nhật đầy đủ driver chính hãng và kiểm tra ổn định nhiệt độ trước khi bàn giao.'
    },
    {
        question: 'Quên mật khẩu tài khoản T-ZONE thì xử lý ra sao?',
        answer: 'Để bảo mật tối đa, mật khẩu người dùng được mã hóa một chiều (Salted SHA-256) và không ai có thể xem lại mật khẩu cũ. Bạn chỉ cần nhấn "Quên mật khẩu / Yêu cầu cấp lại" tại trang Đăng nhập hoặc liên hệ trực tiếp qua biểu mẫu Liên hệ để Admin cấp lại mật khẩu tạm thời mới.'
    }
];
