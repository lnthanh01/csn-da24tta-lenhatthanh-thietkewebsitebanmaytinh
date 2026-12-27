/* ==========================================================================
   T-ZONE - DỮ LIỆU GỐC & SEED DATA (DATA.JS)
   25 sản phẩm tương ứng bộ ảnh assets/image/, vouchers, tài khoản mã hóa mẫu,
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

const COMPONENT_OPTIONS = [
    { id: 'cpu-intel', label: 'CPU Intel Core / Ultra' },
    { id: 'cpu-amd', label: 'CPU AMD Ryzen' },
    { id: 'cpu-apple', label: 'Chip Apple M3 Pro' },
    { id: 'mainboard', label: 'Mainboard Z790 / B760' },
    { id: 'ram', label: 'RAM DDR5 / RGB' },
    { id: 'gpu-rtx', label: 'Card đồ họa RTX 40 Series' },
    { id: 'ssd', label: 'Ổ cứng SSD NVMe' },
    { id: 'psu', label: 'Nguồn máy tính 80+ Gold' },
    { id: 'case', label: 'Thùng Case (Vỏ máy)' },
    { id: 'man-hinh', label: 'Màn hình Gaming OLED' },
    { id: 'ban-phim', label: 'Bàn phím cơ' },
    { id: 'chuot', label: 'Chuột Gaming' },
    { id: 'tai-nghe', label: 'Tai nghe Gaming' },
    { id: 'may-in', label: 'Máy in Laser' }
];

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
    { label: 'Vỏ Case Corsair 4000D Airflow', path: 'assets/image/linh-kien/case_pc.svg' },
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
    },
    {
        id: 'SP25',
        sku: 'TZ-2026-CASE-4000D',
        name: 'Vỏ Case Corsair 4000D Airflow Tempered Glass (Đen)',
        brand: 'Corsair',
        category: 'linh-kien',
        subCategory: 'lk-case',
        components: ['case'],
        badge: 'new',
        flashSale: false,
        price: 2390000,
        oldPrice: 2790000,
        costPrice: 1850000,
        stock: 16,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Mid-Tower ATX • Kính cường lực • Hỗ trợ Radiator 360mm',
        images: [
            'assets/image/linh-kien/case_pc.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Case tiêu chuẩn (Kèm 2 quạt 120mm)', extraPrice: 0 },
            { label: 'Kèm bộ 3 Fan Corsair AR120 RGB (+650.000₫)', extraPrice: 650000 }
        ],
        gifts: [
            'Miễn phí lắp ráp & đi dây giấu cáp khi build PC tại T-ZONE',
            'Tặng bộ dây rút Velcro quản lý cáp thẩm mỹ',
            'Bảo hành chính hãng Corsair 24 tháng'
        ],
        specs: {
            'Chuẩn kích thước': 'Mid-Tower (Hỗ trợ Mini-ITX, Micro-ATX, ATX, E-ATX)',
            'Chất liệu': 'Thép cao cấp, mặt trước lưới thép Airflow, mặt hông kính cường lực',
            'Hỗ trợ tản nhiệt nước': 'Phía trước lên tới 360mm • Phía trên 280mm',
            'Chiều dài GPU tối đa': '360mm (Tương thích RTX 4080 / 4090)',
            'Cổng kết nối trước': '1x USB 3.2 Gen 2 Type-C, 1x USB 3.0 Type-A, Audio 3.5mm'
        },
        description: `
            <p><strong>Corsair 4000D Airflow</strong> sở hữu thiết kế mặt trước dạng lưới tối ưu luồng gió mát, không gian đi dây RapidRoute rộng rãi và mặt kính cường lực khoe trọn linh kiện.</p>
        `
    },
    {
        id: 'SP26',
        sku: 'TZ-2026-TP-E14G6',
        name: 'Laptop Lenovo ThinkPad E14 Gen 6 (Ultra 5 / 16GB / 512GB)',
        brand: 'Lenovo',
        category: 'laptop',
        subCategory: 'laptop-office',
        components: ['cpu-intel'],
        badge: 'new',
        flashSale: false,
        price: 20990000,
        oldPrice: 23490000,
        costPrice: 18200000,
        stock: 14,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Core Ultra 5 125U • 16GB DDR5 • 512GB SSD • 14" FHD+ IPS',
        images: [
            'assets/image/laptop/thinkpad_e14.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (Ultra 5 / 16GB / 512GB)', extraPrice: 0 },
            { label: 'Nâng cấp 32GB RAM / 1TB SSD (+2.400.000₫)', extraPrice: 2400000 }
        ],
        gifts: [
            'Tặng Túi chống sốc ThinkPad chính hãng',
            'Tặng Chuột không dây Logitech Silent',
            'Cài đặt Office & bảo trì vệ sinh miễn phí'
        ],
        specs: {
            'Vi xử lý (CPU)': 'Intel Core Ultra 5 125U (12 nhân 14 luồng, AI Boost NPU)',
            'RAM': '16GB DDR5 5600MHz (2 khe nâng cấp tối đa 64GB)',
            'Ổ cứng': '512GB SSD M.2 NVMe PCIe 4.0',
            'Màn hình': '14 inch WUXGA (1920x1200) IPS chống chói 300 nits',
            'Bàn phím & Bảo mật': 'Bàn phím ThinkPad có TrackPoint, Cảm biến vân tay, IR FaceID',
            'Trọng lượng': '1.44 kg • Vỏ nhôm đạt chuẩn quân đội MIL-STD-810H'
        },
        description: `
            <p><strong>Lenovo ThinkPad E14 Gen 6</strong> là chuẩn mực laptop văn phòng doanh nhân bền bỉ với bàn phím gõ sướng hàng đầu và bảo mật phần cứng toàn diện.</p>
        `
    },
    {
        id: 'SP27',
        sku: 'TZ-2026-DELL-5440',
        name: 'Laptop Dell Inspiron 14 5440 (Core i5-1334U / 16GB / 512GB)',
        brand: 'Dell',
        category: 'laptop',
        subCategory: 'laptop-office',
        components: ['cpu-intel'],
        badge: 'sale',
        flashSale: true,
        price: 16490000,
        oldPrice: 18990000,
        costPrice: 14100000,
        stock: 18,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Core i5-1334U • 16GB DDR5 • 512GB SSD • 14" FHD+ 16:10',
        images: [
            'assets/image/laptop/dell_inspiron14.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (i5 / 16GB / 512GB)', extraPrice: 0 },
            { label: 'Nâng cấp SSD 1TB (+950.000₫)', extraPrice: 950000 }
        ],
        gifts: [
            'Tặng Balo Dell Essential + Chuột không dây',
            'Giảm thêm 300.000₫ cho Sinh viên'
        ],
        specs: {
            'Vi xử lý (CPU)': 'Intel Core i5-1334U (10 nhân 12 luồng, up to 4.6GHz)',
            'RAM': '16GB DDR5 4400MHz',
            'Ổ cứng': '512GB M.2 PCIe NVMe SSD',
            'Màn hình': '14 inch FHD+ (1920x1200) Anti-Glare ComfortView',
            'Pin & Trọng lượng': '54Wh ExpressCharge • 1.54 kg'
        },
        description: `
            <p><strong>Dell Inspiron 14 5440</strong> mang thiết kế tối giản thanh lịch, hiệu năng mượt mà cho kế toán, văn phòng, học tập và làm việc từ xa.</p>
        `
    },
    {
        id: 'SP28',
        sku: 'TZ-2026-YOGA-7I-AI',
        name: 'Laptop Lenovo Yoga Slim 7i Aura Edition AI (Ultra 7 258V / 32GB / 1TB)',
        brand: 'Lenovo',
        category: 'laptop',
        subCategory: 'laptop-ai',
        components: ['cpu-intel'],
        badge: 'hot',
        flashSale: false,
        price: 35990000,
        oldPrice: 39990000,
        costPrice: 31500000,
        stock: 9,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Core Ultra 7 258V • NPU 47 TOPS • 32GB • 1TB • 2.8K PureSight',
        images: [
            'assets/image/laptop/yoga_slim7i_ai.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Ultra 7 258V / 32GB / 1TB SSD', extraPrice: 0 }
        ],
        gifts: [
            'Tặng Chuột Lenovo Yoga Pro Wireless',
            'Tặng Túi da chống sốc cao cấp',
            'Bảo hành Premium Care 24 tháng'
        ],
        specs: {
            'Vi xử lý (CPU)': 'Intel Core Ultra 7 258V (Lunar Lake, NPU 47 TOPS Copilot+ PC)',
            'RAM': '32GB LPDDR5x 8533MT/s tích hợp on-package',
            'Ổ cứng': '1TB SSD M.2 PCIe 4.0',
            'Màn hình': '15.3 inch 2.8K (2880x1800) 120Hz, 500 nits, 100% DCI-P3',
            'Pin & Trọng lượng': '70Wh dùng tới 18 giờ • 1.46 kg'
        },
        description: `
            <p><strong>Lenovo Yoga Slim 7i Aura Edition</strong> đạt chuẩn Copilot+ PC với NPU 47 TOPS xử lý AI cục bộ siêu nhanh và thời lượng pin cả ngày làm việc.</p>
        `
    },
    {
        id: 'SP29',
        sku: 'TZ-2026-SWIFT-AI14',
        name: 'Laptop Acer Swift Go 14 AI OLED (Ryzen AI 9 365 / 32GB / 1TB)',
        brand: 'Acer',
        category: 'laptop',
        subCategory: 'laptop-ai',
        components: ['cpu-amd'],
        badge: 'new',
        flashSale: false,
        price: 28990000,
        oldPrice: 32490000,
        costPrice: 25200000,
        stock: 11,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Ryzen AI 9 365 • NPU 50 TOPS • 32GB • 1TB • 2.8K OLED 90Hz',
        images: [
            'assets/image/laptop/acer_swift_ai14.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Ryzen AI 9 / 32GB / 1TB OLED', extraPrice: 0 }
        ],
        gifts: [
            'Tặng Balo Acer Urban + Chuột không dây',
            'Bảo hành VIP 3S1 chính hãng 24 tháng'
        ],
        specs: {
            'Vi xử lý (CPU)': 'AMD Ryzen AI 9 365 (10 nhân 20 luồng, XDNA2 NPU 50 TOPS)',
            'Card đồ họa (GPU)': 'AMD Radeon 880M RDNA 3.5',
            'RAM': '32GB LPDDR5X',
            'Ổ cứng': '1TB PCIe Gen4 NVMe SSD',
            'Màn hình': '14 inch 2.8K OLED 90Hz, 100% DCI-P3, DisplayHDR True Black 500',
            'Trọng lượng': '1.32 kg siêu mỏng nhẹ'
        },
        description: `
            <p><strong>Acer Swift Go 14 AI OLED</strong> trang bị AMD Ryzen AI 300 Series 50 TOPS mạnh mẽ, màn hình OLED 2.8K rực rỡ cho sáng tạo nội dung và văn phòng AI.</p>
        `
    },
    {
        id: 'SP30',
        sku: 'TZ-2026-TUFA15-4060',
        name: 'Laptop Gaming ASUS TUF Gaming A15 (Ryzen 7 8845HS / RTX 4060 / 16GB)',
        brand: 'ASUS',
        category: 'laptop',
        subCategory: 'laptop-gaming',
        components: ['cpu-amd', 'gpu-rtx'],
        badge: 'hot',
        flashSale: true,
        price: 27990000,
        oldPrice: 31990000,
        costPrice: 24200000,
        stock: 13,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Ryzen 7 8845HS • RTX 4060 8GB 140W • 16GB DDR5 • 144Hz 100% sRGB',
        images: [
            'assets/image/laptop/asus_tuf_a15.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Tiêu chuẩn (16GB / 512GB SSD)', extraPrice: 0 },
            { label: 'Nâng cấp 32GB RAM / 1TB SSD (+2.100.000₫)', extraPrice: 2100000 }
        ],
        gifts: [
            'Tặng Balo ASUS TUF Gaming',
            'Tặng Chuột ASUS TUF M3 Gen II',
            'Miễn phí vệ sinh & tra keo tản nhiệt định kỳ'
        ],
        specs: {
            'Vi xử lý (CPU)': 'AMD Ryzen 7 8845HS (8 nhân 16 luồng, AI NPU, up to 5.1GHz)',
            'Card đồ họa (GPU)': 'NVIDIA GeForce RTX 4060 8GB GDDR6 (140W MUX Switch)',
            'RAM': '16GB DDR5 5600MHz (2 khe nâng cấp tối đa 64GB)',
            'Ổ cứng': '512GB SSD M.2 PCIe 4.0 (Còn trống 1 khe M.2)',
            'Màn hình': '15.6 inch FHD IPS 144Hz, 100% sRGB, G-Sync',
            'Pin & Độ bền': '90WHrs • Chuẩn bền quân đội MIL-STD-810H'
        },
        description: `
            <p><strong>ASUS TUF Gaming A15</strong> nổi tiếng với pin khủng 90Wh, RTX 4060 full công suất 140W và màn hình chuẩn màu 100% sRGB chiến mượt mọi game eSports/AAA.</p>
        `
    },
    {
        id: 'SP31',
        sku: 'TZ-2026-CPU-14900K',
        name: 'CPU Intel Core i9-14900K (24 Nhân 32 Luồng / Up to 6.0GHz / LGA 1700)',
        brand: 'Intel',
        category: 'linh-kien',
        subCategory: 'lk-cpu',
        components: ['cpu-intel'],
        badge: 'hot',
        flashSale: false,
        price: 14490000,
        oldPrice: 16290000,
        costPrice: 12600000,
        stock: 10,
        rating: 0,
        reviewCount: 0,
        specsSummary: '24 Nhân (8P+16E) • 32 Luồng • Turbo 6.0GHz • LGA 1700',
        images: [
            'assets/image/linh-kien/cpu_i9_14900k.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Full Box Chính Hãng (No Fan)', extraPrice: 0 }
        ],
        gifts: [
            'Tặng keo tản nhiệt Arctic MX-6 chính hãng',
            'Bảo hành Intel 36 tháng'
        ],
        specs: {
            'Số nhân / luồng': '24 nhân (8 P-core + 16 E-core) / 32 luồng',
            'Xung nhịp tối đa': '6.0 GHz (Thermal Velocity Boost)',
            'Bộ nhớ đệm': '36MB L3 Cache',
            'Socket': 'LGA 1700 (Z790 / B760)',
            'Đồ họa tích hợp': 'Intel UHD Graphics 770'
        },
        description: `
            <p><strong>Intel Core i9-14900K</strong> đạt xung nhịp đơn nhân tới 6.0GHz cho PC Gaming cao cấp, dựng phim Premiere và render đa luồng.</p>
        `
    },
    {
        id: 'SP32',
        sku: 'TZ-2026-CPU-14600K',
        name: 'CPU Intel Core i5-14600K (14 Nhân 20 Luồng / Up to 5.3GHz / LGA 1700)',
        brand: 'Intel',
        category: 'linh-kien',
        subCategory: 'lk-cpu',
        components: ['cpu-intel'],
        badge: 'sale',
        flashSale: true,
        price: 7890000,
        oldPrice: 8990000,
        costPrice: 6750000,
        stock: 22,
        rating: 0,
        reviewCount: 0,
        specsSummary: '14 Nhân (6P+8E) • 20 Luồng • Turbo 5.3GHz • LGA 1700',
        images: [
            'assets/image/linh-kien/cpu_i5_14600k.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Full Box Chính Hãng', extraPrice: 0 }
        ],
        gifts: [
            'Miễn phí lắp đặt & tra keo tản nhiệt tại T-ZONE',
            'Bảo hành Intel 36 tháng'
        ],
        specs: {
            'Số nhân / luồng': '14 nhân (6 P-core + 8 E-core) / 20 luồng',
            'Xung nhịp Turbo': 'Tối đa 5.3 GHz',
            'Bộ nhớ đệm': '24MB L3 Cache',
            'RAM hỗ trợ': 'DDR4 3200MHz & DDR5 5600MHz'
        },
        description: `
            <p><strong>Intel Core i5-14600K</strong> là CPU tầm trung quốc dân cân đẹp RTX 4070 / RTX 4070 Ti Super mà vẫn giữ nhiệt độ dễ kiểm soát.</p>
        `
    },
    {
        id: 'SP33',
        sku: 'TZ-2026-CPU-9800X3D',
        name: 'CPU AMD Ryzen 7 9800X3D (8 Nhân 16 Luồng / 104MB Cache / AM5)',
        brand: 'AMD',
        category: 'linh-kien',
        subCategory: 'lk-cpu',
        components: ['cpu-amd'],
        badge: 'hot',
        flashSale: false,
        price: 12990000,
        oldPrice: 14290000,
        costPrice: 11200000,
        stock: 8,
        rating: 0,
        reviewCount: 0,
        specsSummary: '8 Nhân 16 Luồng • 3D V-Cache Gen 2 104MB • Socket AM5',
        images: [
            'assets/image/linh-kien/cpu_r7_9800x3d.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Full Box Chính Hãng AM5', extraPrice: 0 }
        ],
        gifts: [
            'Tặng keo tản nhiệt Thermal Grizzly',
            'Bảo hành chính hãng AMD 36 tháng'
        ],
        specs: {
            'Kiến trúc': 'AMD Zen 5 • 3D V-Cache thế hệ 2',
            'Số nhân / luồng': '8 nhân / 16 luồng',
            'Xung nhịp': '4.7 GHz Base / 5.2 GHz Boost',
            'Tổng bộ nhớ đệm': '104MB (L2 + L3 3D V-Cache)',
            'Socket': 'AM5 (X870 / B650)'
        },
        description: `
            <p><strong>AMD Ryzen 7 9800X3D</strong> dẫn đầu hiệu năng chơi game thế giới nhờ công nghệ 3D V-Cache thế hệ mới đặt dưới CCD giúp mát mẻ và boost cao hơn.</p>
        `
    },
    {
        id: 'SP34',
        sku: 'TZ-2026-CPU-9950X',
        name: 'CPU AMD Ryzen 9 9950X (16 Nhân 32 Luồng / Up to 5.7GHz / AM5)',
        brand: 'AMD',
        category: 'linh-kien',
        subCategory: 'lk-cpu',
        components: ['cpu-amd'],
        badge: 'new',
        flashSale: false,
        price: 16490000,
        oldPrice: 18490000,
        costPrice: 14400000,
        stock: 7,
        rating: 0,
        reviewCount: 0,
        specsSummary: '16 Nhân 32 Luồng • Zen 5 • Boost 5.7GHz • 80MB Cache',
        images: [
            'assets/image/linh-kien/cpu_r9_9950x.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Full Box Chính Hãng AM5', extraPrice: 0 }
        ],
        gifts: [
            'Miễn phí cập nhật BIOS AM5 & lắp đặt',
            'Bảo hành chính hãng AMD 36 tháng'
        ],
        specs: {
            'Số nhân / luồng': '16 nhân / 32 luồng (Kiến trúc Zen 5 4nm)',
            'Xung nhịp Boost': 'Lên tới 5.7 GHz',
            'Bộ nhớ đệm': '80MB Total Cache',
            'Socket': 'AM5 • Hỗ trợ DDR5 & PCIe 5.0'
        },
        description: `
            <p><strong>AMD Ryzen 9 9950X</strong> là quái vật xử lý đa nhiệm, biên dịch code, Unreal Engine 5 và render video 8K chuyên nghiệp.</p>
        `
    },
    {
        id: 'SP35',
        sku: 'TZ-2026-CPU-7600X',
        name: 'CPU AMD Ryzen 5 7600X (6 Nhân 12 Luồng / Up to 5.3GHz / AM5)',
        brand: 'AMD',
        category: 'linh-kien',
        subCategory: 'lk-cpu',
        components: ['cpu-amd'],
        badge: 'sale',
        flashSale: true,
        price: 5290000,
        oldPrice: 6190000,
        costPrice: 4500000,
        stock: 25,
        rating: 0,
        reviewCount: 0,
        specsSummary: '6 Nhân 12 Luồng • Boost 5.3GHz • PCIe 5.0 • Socket AM5',
        images: [
            'assets/image/linh-kien/cpu_r5_7600x.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Full Box Chính Hãng AM5', extraPrice: 0 }
        ],
        gifts: [
            'Miễn phí lắp đặt cùng combo Mainboard B650',
            'Bảo hành chính hãng 36 tháng'
        ],
        specs: {
            'Số nhân / luồng': '6 nhân / 12 luồng',
            'Xung nhịp': '4.7 GHz Base / 5.3 GHz Boost',
            'Bộ nhớ đệm': '38MB Cache',
            'Socket': 'AM5 • Hỗ trợ DDR5'
        },
        description: `
            <p><strong>AMD Ryzen 5 7600X</strong> giúp bạn tiếp cận nền tảng AM5 DDR5 với chi phí hợp lý và hiệu năng gaming cực tốt cùng RTX 4060/4070.</p>
        `
    },
    {
        id: 'SP36',
        sku: 'TZ-2026-MAIN-B760M',
        name: 'Mainboard MSI MAG B760M MORTAR WIFI II (DDR5 / LGA 1700)',
        brand: 'MSI',
        category: 'linh-kien',
        subCategory: 'lk-main',
        components: ['mainboard'],
        badge: 'hot',
        flashSale: false,
        price: 4690000,
        oldPrice: 5290000,
        costPrice: 3950000,
        stock: 16,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Micro-ATX LGA 1700 • DDR5 • 3x M.2 • WiFi 6E • 12+1+1 VRM',
        images: [
            'assets/image/linh-kien/main_msi_b760m.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'M-ATX Chính hãng MSI', extraPrice: 0 }
        ],
        gifts: [
            'Miễn phí cập nhật BIOS mới nhất',
            'Bảo hành chính hãng MSI 36 tháng'
        ],
        specs: {
            'Socket & Chipset': 'Intel LGA 1700 • Chipset B760 (Micro-ATX)',
            'RAM hỗ trợ': '4x DDR5 tới 256GB (7800+ MT/s OC)',
            'Lưu trữ': '3x Khe M.2 PCIe 4.0 x4',
            'Kết nối mạng': 'Wi-Fi 6E + Realtek 2.5G LAN'
        },
        description: `
            <p><strong>MSI MAG B760M MORTAR WIFI II</strong> sở hữu VRM 75A mạnh mẽ kéo mượt Core i5/i7 dòng K trong form Micro-ATX gọn gàng.</p>
        `
    },
    {
        id: 'SP37',
        sku: 'TZ-2026-MAIN-Z790AE',
        name: 'Mainboard Gigabyte Z790 AORUS ELITE AX (DDR5 / LGA 1700)',
        brand: 'Gigabyte',
        category: 'linh-kien',
        subCategory: 'lk-main',
        components: ['mainboard'],
        badge: 'new',
        flashSale: false,
        price: 6990000,
        oldPrice: 7890000,
        costPrice: 5900000,
        stock: 11,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'ATX LGA 1700 • DDR5 • 4x M.2 • 16+1+2 VRM 70A • WiFi 6E',
        images: [
            'assets/image/linh-kien/main_giga_z790.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'ATX Chính hãng Gigabyte', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng 36 tháng'
        ],
        specs: {
            'Socket & Chipset': 'Intel LGA 1700 • Z790 ATX',
            'Cấp nguồn': 'Twin 16+1+2 Phases 70A Smart Power Stage',
            'Lưu trữ': '4x M.2 PCIe 4.0 x4 có tản nhiệt Thermal Guard III',
            'Tiện ích': 'PCIe EZ-Latch & M.2 EZ-Latch Plus tháo lắp không cần ốc'
        },
        description: `
            <p><strong>Gigabyte Z790 AORUS ELITE AX</strong> cân bằng hoàn hảo giữa thiết kế tản nhiệt nguyên khối cỡ lớn và khả năng cấp nguồn bền bỉ cho i7/i9.</p>
        `
    },
    {
        id: 'SP38',
        sku: 'TZ-2026-MAIN-B650M',
        name: 'Mainboard ASUS TUF GAMING B650M-PLUS WIFI (AM5 / DDR5)',
        brand: 'ASUS',
        category: 'linh-kien',
        subCategory: 'lk-main',
        components: ['mainboard'],
        badge: 'sale',
        flashSale: true,
        price: 5290000,
        oldPrice: 5990000,
        costPrice: 4450000,
        stock: 15,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Micro-ATX AM5 • DDR5 • PCIe 5.0 M.2 • WiFi 6 • 12+2 VRM',
        images: [
            'assets/image/linh-kien/main_asus_b650m.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'M-ATX AM5 Chính hãng', extraPrice: 0 }
        ],
        gifts: [
            'Hỗ trợ flash BIOS hỗ trợ Ryzen 9000 miễn phí',
            'Bảo hành 36 tháng'
        ],
        specs: {
            'Socket & Chipset': 'AMD AM5 • Chipset B650 Micro-ATX',
            'RAM hỗ trợ': '4x DDR5 EXPO tối đa 192GB',
            'Khe M.2': '1x PCIe 5.0 M.2 + 1x PCIe 4.0 M.2',
            'Mạng': 'Wi-Fi 6 + LAN 2.5Gb TUF LANGuard'
        },
        description: `
            <p><strong>ASUS TUF GAMING B650M-PLUS WIFI</strong> sẵn sàng cho cả Ryzen 7000 lẫn Ryzen 9000X3D với linh kiện chuẩn quân đội cực kỳ ổn định.</p>
        `
    },
    {
        id: 'SP39',
        sku: 'TZ-2026-MAIN-X870E',
        name: 'Mainboard MSI MPG X870E CARBON WIFI (AM5 / PCIe 5.0 / WiFi 7)',
        brand: 'MSI',
        category: 'linh-kien',
        subCategory: 'lk-main',
        components: ['mainboard'],
        badge: 'new',
        flashSale: false,
        price: 12490000,
        oldPrice: 13990000,
        costPrice: 10600000,
        stock: 6,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'ATX AM5 Flagship • 18+2+1 VRM 110A • WiFi 7 • 2x USB4 40Gbps',
        images: [
            'assets/image/linh-kien/main_msi_x870e.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'ATX Flagship AM5', extraPrice: 0 }
        ],
        gifts: [
            'Tặng USB Driver + Bộ sticker MSI Gaming',
            'Bảo hành 36 tháng'
        ],
        specs: {
            'Socket & Chipset': 'AMD AM5 • Chipset X870E ATX',
            'Cấp nguồn': '18+2+1 Duet Rail Power 110A Smart Power Stage',
            'Khe mở rộng': '2x PCIe 5.0 x16 • 4x M.2 (2 khe Gen5)',
            'Kết nối cao cấp': 'Wi-Fi 7 320MHz • LAN 5G + 2.5G • 2x USB4 40Gbps'
        },
        description: `
            <p><strong>MSI MPG X870E CARBON WIFI</strong> là bo mạch chủ đầu bảng cho Ryzen 9 9950X và 9800X3D với khả năng mở rộng chuẩn PCIe 5.0 và Wi-Fi 7.</p>
        `
    },
    {
        id: 'SP40',
        sku: 'TZ-2026-MAIN-B760MD4',
        name: 'Mainboard Gigabyte B760M GAMING PLUS WIFI DDR4 (LGA 1700)',
        brand: 'Gigabyte',
        category: 'linh-kien',
        subCategory: 'lk-main',
        components: ['mainboard'],
        badge: 'sale',
        flashSale: false,
        price: 3390000,
        oldPrice: 3890000,
        costPrice: 2850000,
        stock: 20,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Micro-ATX LGA 1700 • Hỗ trợ DDR4 Tiết Kiệm • 2x M.2 • WiFi',
        images: [
            'assets/image/linh-kien/main_giga_b760d4.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'B760M DDR4 WiFi', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng 36 tháng'
        ],
        specs: {
            'Socket & Chipset': 'Intel LGA 1700 • Chipset B760 Micro-ATX',
            'RAM hỗ trợ': '4x DDR4 lên tới 128GB (5333MHz OC)',
            'Lưu trữ': '2x M.2 PCIe 4.0 x4',
            'Kết nối': 'Wi-Fi Dual-Band + GbE LAN'
        },
        description: `
            <p><strong>Gigabyte B760M GAMING PLUS WIFI DDR4</strong> tối ưu chi phí build PC tầm trung tận dụng RAM DDR4 mà vẫn đủ Wi-Fi và 2 khe SSD Gen4.</p>
        `
    },
    {
        id: 'SP41',
        sku: 'TZ-2026-RAM-TZ5N32',
        name: 'RAM G.SKILL Trident Z5 Neo RGB 32GB (2x16GB) DDR5 6000MHz EXPO',
        brand: 'G.Skill',
        category: 'linh-kien',
        subCategory: 'lk-ram',
        components: ['ram'],
        badge: 'hot',
        flashSale: false,
        price: 3690000,
        oldPrice: 4190000,
        costPrice: 3050000,
        stock: 18,
        rating: 0,
        reviewCount: 0,
        specsSummary: '32GB (2x16GB) DDR5 • 6000MHz CL30 • AMD EXPO & XMP',
        images: [
            'assets/image/linh-kien/ram_trident_z5.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Kit 32GB (2x16GB) 6000MHz CL30 Đen', extraPrice: 0 },
            { label: 'Kit 64GB (2x32GB) 6000MHz CL30 (+3.400.000₫)', extraPrice: 3400000 }
        ],
        gifts: [
            'Hỗ trợ lắp đặt & bật EXPO trên BIOS',
            'Bảo hành 36 tháng'
        ],
        specs: {
            'Dung lượng': '32GB (2 x 16GB)',
            'Bus & Timing': 'DDR5-6000 • CL30-38-38-96 • 1.35V',
            'Công nghệ ép xung': 'AMD EXPO Ready'
        },
        description: `
            <p><strong>G.SKILL Trident Z5 Neo RGB</strong> đạt chuẩn độ trễ thấp CL30 chuyên trị cấu hình AMD Ryzen 7000/9000 với dải LED RGB mượt mà.</p>
        `
    },
    {
        id: 'SP42',
        sku: 'TZ-2026-RAM-KFB16D4',
        name: 'RAM Kingston FURY Beast 16GB (2x8GB) DDR4 3200MHz CL16',
        brand: 'Kingston',
        category: 'linh-kien',
        subCategory: 'lk-ram',
        components: ['ram'],
        badge: 'sale',
        flashSale: true,
        price: 1190000,
        oldPrice: 1450000,
        costPrice: 920000,
        stock: 40,
        rating: 0,
        reviewCount: 0,
        specsSummary: '16GB (2x8GB) DDR4 • Bus 3200MHz CL16 • Tản Nhiệt Thép Đen',
        images: [
            'assets/image/linh-kien/ram_kingston_d4.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Kit 16GB (2x8GB) 3200MHz', extraPrice: 0 },
            { label: 'Kit 32GB (2x16GB) 3200MHz (+990.000₫)', extraPrice: 990000 }
        ],
        gifts: [
            'Bảo hành chính hãng 36 tháng 1 đổi 1'
        ],
        specs: {
            'Dung lượng': '16GB (2 x 8GB Dual Channel)',
            'Chuẩn & Tốc độ': 'DDR4 3200MT/s CL16',
            'Tương thích': 'Tất cả Mainboard DDR4 Intel / AMD'
        },
        description: `
            <p><strong>Kingston FURY Beast DDR4 16GB</strong> mang đến sự ổn định tuyệt đối cho PC văn phòng và PC gaming DDR4 tầm trung.</p>
        `
    },
    {
        id: 'SP43',
        sku: 'TZ-2026-RAM-DOM64',
        name: 'RAM Corsair Dominator Titanium RGB 64GB (2x32GB) DDR5 6400MHz',
        brand: 'Corsair',
        category: 'linh-kien',
        subCategory: 'lk-ram',
        components: ['ram'],
        badge: 'new',
        flashSale: false,
        price: 7990000,
        oldPrice: 8890000,
        costPrice: 6700000,
        stock: 8,
        rating: 0,
        reviewCount: 0,
        specsSummary: '64GB (2x32GB) DDR5 • 6400MHz CL32 • Top Bar Thay Thế • DHX Cooling',
        images: [
            'assets/image/linh-kien/ram_dominator_64.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Kit 64GB (2x32GB) Đen XMP', extraPrice: 0 }
        ],
        gifts: [
            'Miễn phí lắp đặt & kiểm tra XMP',
            'Bảo hành chính hãng Corsair 60 tháng'
        ],
        specs: {
            'Dung lượng': '64GB (2 x 32GB)',
            'Chuẩn & Tốc độ': 'DDR5 6400MHz CL32',
            'Tản nhiệt': 'Nhôm rèn DHX Cooling + 11 đèn Capellix RGB'
        },
        description: `
            <p><strong>Corsair Dominator Titanium 64GB</strong> đáp ứng khắt khe nhu cầu dựng video 4K/8K, chạy mô hình AI và máy ảo nặng.</p>
        `
    },
    {
        id: 'SP44',
        sku: 'TZ-2026-RAM-KFBR32D5',
        name: 'RAM Kingston FURY Beast RGB 32GB (2x16GB) DDR5 5600MHz',
        brand: 'Kingston',
        category: 'linh-kien',
        subCategory: 'lk-ram',
        components: ['ram'],
        badge: 'sale',
        flashSale: false,
        price: 3190000,
        oldPrice: 3590000,
        costPrice: 2600000,
        stock: 24,
        rating: 0,
        reviewCount: 0,
        specsSummary: '32GB (2x16GB) DDR5 • 5600MHz CL36 • Infrared Sync RGB',
        images: [
            'assets/image/linh-kien/ram_fury_d5.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Kit 32GB (2x16GB) 5600MHz RGB', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng 36 tháng'
        ],
        specs: {
            'Dung lượng': '32GB (2 x 16GB)',
            'Tốc độ': 'DDR5 5600MT/s CL36',
            'Công nghệ': 'Kingston Infrared Sync giữ ánh sáng RGB đồng nhất'
        },
        description: `
            <p><strong>Kingston FURY Beast RGB DDR5 32GB</strong> là lựa chọn nâng cấp DDR5 có mức giá dễ tiếp cận và tương thích rộng rãi nhiều bo mạch chủ.</p>
        `
    },
    {
        id: 'SP45',
        sku: 'TZ-2026-RAM-RJW32',
        name: 'RAM G.SKILL Ripjaws S5 32GB (2x16GB) DDR5 6000MHz XMP Đen',
        brand: 'G.Skill',
        category: 'linh-kien',
        subCategory: 'lk-ram',
        components: ['ram'],
        badge: 'new',
        flashSale: false,
        price: 3090000,
        oldPrice: 3490000,
        costPrice: 2520000,
        stock: 22,
        rating: 0,
        reviewCount: 0,
        specsSummary: '32GB (2x16GB) DDR5 • 6000MHz CL32 • Low-Profile 33mm Không Cấn Tản',
        images: [
            'assets/image/linh-kien/ram_ripjaws_s5.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Kit 32GB (2x16GB) 6000MHz Đen', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng 36 tháng'
        ],
        specs: {
            'Dung lượng': '32GB (2 x 16GB)',
            'Chiều cao tản nhiệt': 'Chỉ 33mm (Không cấn tản nhiệt khí tháp đôi lớn)',
            'Tốc độ': 'DDR5 6000MHz CL32 Intel XMP 3.0'
        },
        description: `
            <p><strong>G.SKILL Ripjaws S5 32GB</strong> có thiết kế thấp 33mm không LED RGB cực gọn, lắp vừa mọi tản nhiệt khí Dual-Tower và case nhỏ.</p>
        `
    },
    {
        id: 'SP46',
        sku: 'TZ-2026-VGA-4080S',
        name: 'Card Màn Hình ASUS ROG STRIX GeForce RTX 4080 SUPER 16GB OC',
        brand: 'ASUS',
        category: 'linh-kien',
        subCategory: 'lk-vga',
        components: ['gpu-rtx'],
        badge: 'hot',
        flashSale: false,
        price: 33990000,
        oldPrice: 36990000,
        costPrice: 29500000,
        stock: 6,
        rating: 0,
        reviewCount: 0,
        specsSummary: '16GB GDDR6X • 10240 CUDA • DLSS 3.5 • Tản Axial-tech 3.5 Slot',
        images: [
            'assets/image/linh-kien/vga_rog_4080s.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'ROG STRIX 16GB OC Edition', extraPrice: 0 }
        ],
        gifts: [
            'Tặng Giá đỡ VGA ROG Wingwall',
            'Tặng dây nguồn 12VHPWR',
            'Bảo hành 36 tháng'
        ],
        specs: {
            'GPU & VRAM': 'RTX 4080 SUPER • 16GB GDDR6X 256-bit',
            'Nhân CUDA': '10240 nhân • 836 AI TOPS',
            'Nguồn khuyến nghị': '850W ATX 3.0'
        },
        description: `
            <p><strong>ASUS ROG STRIX RTX 4080 SUPER</strong> sở hữu buồng hơi Vapor Chamber và 3 quạt Axial-tech cực mát để chiến game 4K và huấn luyện AI 16GB VRAM.</p>
        `
    },
    {
        id: 'SP47',
        sku: 'TZ-2026-VGA-4060',
        name: 'Card Màn Hình Gigabyte GeForce RTX 4060 EAGLE OC 8GB',
        brand: 'Gigabyte',
        category: 'linh-kien',
        subCategory: 'lk-vga',
        components: ['gpu-rtx'],
        badge: 'sale',
        flashSale: true,
        price: 8490000,
        oldPrice: 9490000,
        costPrice: 7200000,
        stock: 20,
        rating: 0,
        reviewCount: 0,
        specsSummary: '8GB GDDR6 • DLSS 3 Frame Gen • 3 Fan WINDFORCE • TDP 115W',
        images: [
            'assets/image/linh-kien/vga_rtx4060.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: '8GB GDDR6 OC 3 Fan', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng Gigabyte 36 tháng'
        ],
        specs: {
            'GPU & VRAM': 'GeForce RTX 4060 • 8GB GDDR6 128-bit',
            'Công nghệ': 'DLSS 3 Frame Generation & AV1 Encoder',
            'Nguồn khuyến nghị': '450W–550W (1 đầu 8-pin)'
        },
        description: `
            <p><strong>Gigabyte RTX 4060 EAGLE OC</strong> cực kỳ tiết kiệm điện, mát mẻ với 3 quạt WINDFORCE và chiến mượt game Full HD max setting.</p>
        `
    },
    {
        id: 'SP48',
        sku: 'TZ-2026-VGA-4060TI',
        name: 'Card Màn Hình ASUS DUAL GeForce RTX 4060 Ti OC 8GB',
        brand: 'ASUS',
        category: 'linh-kien',
        subCategory: 'lk-vga',
        components: ['gpu-rtx'],
        badge: 'new',
        flashSale: false,
        price: 11490000,
        oldPrice: 12790000,
        costPrice: 9800000,
        stock: 14,
        rating: 0,
        reviewCount: 0,
        specsSummary: '8GB GDDR6 • 4352 CUDA • 2 Fan Axial-tech Gọn Case mATX',
        images: [
            'assets/image/linh-kien/vga_rtx4060ti.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'ASUS DUAL 8GB OC', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng ASUS 36 tháng'
        ],
        specs: {
            'GPU & VRAM': 'RTX 4060 Ti • 8GB GDDR6',
            'Kích thước': '227mm gọn gàng lắp vừa mọi case Mini/mATX',
            'Nguồn khuyến nghị': '650W'
        },
        description: `
            <p><strong>ASUS DUAL RTX 4060 Ti OC</strong> nổi bật ở độ ồn thấp, quạt ngừng quay dưới 50°C và hiệu năng vững vàng ở độ phân giải 1080p/2K.</p>
        `
    },
    {
        id: 'SP49',
        sku: 'TZ-2026-VGA-4070TIS',
        name: 'Card Màn Hình Gigabyte GeForce RTX 4070 Ti SUPER GAMING OC 16GB',
        brand: 'Gigabyte',
        category: 'linh-kien',
        subCategory: 'lk-vga',
        components: ['gpu-rtx'],
        badge: 'hot',
        flashSale: false,
        price: 24990000,
        oldPrice: 27490000,
        costPrice: 21600000,
        stock: 8,
        rating: 0,
        reviewCount: 0,
        specsSummary: '16GB GDDR6X 256-bit • 8448 CUDA • Ray Tracing & AI 16GB VRAM',
        images: [
            'assets/image/linh-kien/vga_4070tis.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'GAMING OC 16GB GDDR6X', extraPrice: 0 }
        ],
        gifts: [
            'Tặng giá đỡ VGA chống xệ',
            'Bảo hành chính hãng 36 tháng'
        ],
        specs: {
            'GPU & VRAM': 'RTX 4070 Ti SUPER • 16GB GDDR6X 256-bit',
            'Nhân CUDA': '8448 nhân',
            'Nguồn khuyến nghị': '750W ATX 3.0'
        },
        description: `
            <p><strong>RTX 4070 Ti SUPER 16GB</strong> là nâng cấp đáng giá với VRAM 16GB 256-bit giúp dựng phim 4K và chạy Stable Diffusion/LLM cục bộ mượt mà.</p>
        `
    },
    {
        id: 'SP50',
        sku: 'TZ-2026-VGA-4090',
        name: 'Card Màn Hình MSI GeForce RTX 4090 SUPRIM X 24GB GDDR6X',
        brand: 'MSI',
        category: 'linh-kien',
        subCategory: 'lk-vga',
        components: ['gpu-rtx'],
        badge: 'hot',
        flashSale: false,
        price: 52990000,
        oldPrice: 56990000,
        costPrice: 46500000,
        stock: 4,
        rating: 0,
        reviewCount: 0,
        specsSummary: '24GB GDDR6X 384-bit • 16384 CUDA • Flagship Tối Thượng 4K & AI',
        images: [
            'assets/image/linh-kien/vga_rtx4090.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'SUPRIM X 24GB Flagship', extraPrice: 0 }
        ],
        gifts: [
            'Tặng Giá đỡ VGA nhôm MSI SUPRIM + Mousepad chính hãng',
            'Bảo hành 36 tháng'
        ],
        specs: {
            'GPU & VRAM': 'GeForce RTX 4090 • 24GB GDDR6X 384-bit',
            'Nhân CUDA': '16384 nhân • 1321 AI TOPS',
            'Nguồn khuyến nghị': '1000W ATX 3.0 trở lên'
        },
        description: `
            <p><strong>MSI RTX 4090 SUPRIM X 24GB</strong> đại diện cho sức mạnh GPU đỉnh cao phục vụ AI Training, 3D Octane/Blender và Gaming 4K Ultra.</p>
        `
    },
    {
        id: 'SP51',
        sku: 'TZ-2026-SSD-SN850X1T',
        name: 'Ổ Cứng SSD WD Black SN850X 1TB M.2 PCIe 4.0 NVMe',
        brand: 'WD',
        category: 'linh-kien',
        subCategory: 'lk-ssd',
        components: ['ssd'],
        badge: 'hot',
        flashSale: false,
        price: 2690000,
        oldPrice: 3190000,
        costPrice: 2180000,
        stock: 26,
        rating: 0,
        reviewCount: 0,
        specsSummary: '1TB PCIe 4.0 NVMe • Đọc 7300MB/s • Ghi 6300MB/s • Game Mode 2.0',
        images: [
            'assets/image/linh-kien/ssd_sn850x.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: '1TB M.2 PCIe 4.0', extraPrice: 0 },
            { label: '2TB M.2 PCIe 4.0 (+1.850.000₫)', extraPrice: 1850000 }
        ],
        gifts: [
            'Miễn phí gắn & cài Windows khi build PC',
            'Bảo hành chính hãng 60 tháng'
        ],
        specs: {
            'Dung lượng & Chuẩn': '1TB M.2 2280 • PCIe Gen 4.0 x4',
            'Tốc độ Đọc / Ghi': '7.300 MB/s / 6.300 MB/s',
            'Độ bền (TBW)': '600 TBW'
        },
        description: `
            <p><strong>WD Black SN850X 1TB</strong> giảm tối đa thời gian load màn chơi với tính năng Predictive Loading chuyên cho PC Gaming cao cấp.</p>
        `
    },
    {
        id: 'SP52',
        sku: 'TZ-2026-SSD-KC3000-1T',
        name: 'Ổ Cứng SSD Kingston KC3000 1TB M.2 PCIe 4.0 NVMe (7000MB/s)',
        brand: 'Kingston',
        category: 'linh-kien',
        subCategory: 'lk-ssd',
        components: ['ssd'],
        badge: 'sale',
        flashSale: true,
        price: 2490000,
        oldPrice: 2890000,
        costPrice: 2020000,
        stock: 30,
        rating: 0,
        reviewCount: 0,
        specsSummary: '1TB PCIe 4.0 • Đọc 7000MB/s • Ghi 6000MB/s • Tản Nhiệt Nhôm Graphene',
        images: [
            'assets/image/linh-kien/ssd_kc3000.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: '1TB PCIe 4.0 x4', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng 60 tháng'
        ],
        specs: {
            'Dung lượng': '1TB M.2 2280',
            'Tốc độ Đọc / Ghi': '7.000 MB/s / 6.000 MB/s',
            'Độ bền': '800 TBW • Kèm tản nhiệt nhôm Graphene lắp vừa cả Laptop'
        },
        description: `
            <p><strong>Kingston KC3000 1TB</strong> được trang bị sẵn lớp tản nhiệt nhôm Graphene siêu mỏng, vừa gắn PC vừa nâng cấp hoàn hảo cho Laptop Gaming.</p>
        `
    },
    {
        id: 'SP53',
        sku: 'TZ-2026-SSD-980PRO1T',
        name: 'Ổ Cứng SSD Samsung 980 PRO 1TB M.2 PCIe 4.0 NVMe',
        brand: 'Samsung',
        category: 'linh-kien',
        subCategory: 'lk-ssd',
        components: ['ssd'],
        badge: 'new',
        flashSale: false,
        price: 2590000,
        oldPrice: 2990000,
        costPrice: 2100000,
        stock: 28,
        rating: 0,
        reviewCount: 0,
        specsSummary: '1TB PCIe 4.0 • Đọc 7000MB/s • Ghi 5000MB/s • Controller Samsung Elpis',
        images: [
            'assets/image/linh-kien/ssd_980pro.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: '1TB PCIe 4.0 NVMe', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng Samsung 60 tháng'
        ],
        specs: {
            'Dung lượng': '1TB M.2 2280',
            'Tốc độ Đọc / Ghi': '7.000 MB/s / 5.000 MB/s',
            'Độ bền': '600 TBW • Quản lý qua Samsung Magician'
        },
        description: `
            <p><strong>Samsung 980 PRO 1TB</strong> là dòng SSD cao cấp nổi tiếng về độ bền và tốc độ duy trì ổn định cho Workstation & Gaming.</p>
        `
    },
    {
        id: 'SP54',
        sku: 'TZ-2026-SSD-NV3-1T',
        name: 'Ổ Cứng SSD Kingston NV3 1TB M.2 PCIe 4.0 NVMe (6000MB/s)',
        brand: 'Kingston',
        category: 'linh-kien',
        subCategory: 'lk-ssd',
        components: ['ssd'],
        badge: 'sale',
        flashSale: false,
        price: 1790000,
        oldPrice: 2150000,
        costPrice: 1450000,
        stock: 45,
        rating: 0,
        reviewCount: 0,
        specsSummary: '1TB PCIe 4.0 • Đọc 6000MB/s • Ghi 4000MB/s • P/P Tối Ưu',
        images: [
            'assets/image/linh-kien/ssd_nv3.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: '1TB PCIe 4.0', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng 36 tháng'
        ],
        specs: {
            'Dung lượng': '1TB M.2 2280',
            'Giao tiếp': 'PCIe 4.0 x4 NVMe',
            'Tốc độ Đọc / Ghi': '6.000 MB/s / 4.000 MB/s'
        },
        description: `
            <p><strong>Kingston NV3 1TB</strong> nâng tốc độ đọc lên 6000MB/s với mức giá siêu tiết kiệm cho mọi dàn PC Gaming và Laptop văn phòng.</p>
        `
    },
    {
        id: 'SP55',
        sku: 'TZ-2026-SSD-SN770-2T',
        name: 'Ổ Cứng SSD WD Black SN770 2TB M.2 PCIe 4.0 NVMe',
        brand: 'WD',
        category: 'linh-kien',
        subCategory: 'lk-ssd',
        components: ['ssd'],
        badge: 'new',
        flashSale: false,
        price: 3690000,
        oldPrice: 4290000,
        costPrice: 3050000,
        stock: 18,
        rating: 0,
        reviewCount: 0,
        specsSummary: '2TB PCIe 4.0 NVMe • Đọc 5150MB/s • Ghi 4850MB/s • Lưu Game Thoải Mái',
        images: [
            'assets/image/linh-kien/ssd_sn770_2t.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: '2TB PCIe 4.0', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng WD 60 tháng'
        ],
        specs: {
            'Dung lượng': '2TB M.2 2280',
            'Tốc độ Đọc / Ghi': '5.150 MB/s / 4.850 MB/s',
            'Độ bền': '1.200 TBW'
        },
        description: `
            <p><strong>WD Black SN770 2TB</strong> giải quyết bài toán thiếu dung lượng cài game AAA hàng trăm GB và lưu project video lớn với giá cực hợp lý.</p>
        `
    },
    {
        id: 'SP56',
        sku: 'TZ-2026-PSU-ROG1000',
        name: 'Nguồn Máy Tính ASUS ROG STRIX 1000W Gold Aura Edition ATX 3.0',
        brand: 'ASUS',
        category: 'linh-kien',
        subCategory: 'lk-psu',
        components: ['psu'],
        badge: 'hot',
        flashSale: false,
        price: 5490000,
        oldPrice: 6290000,
        costPrice: 4650000,
        stock: 9,
        rating: 0,
        reviewCount: 0,
        specsSummary: '1000W • 80 Plus Gold • ATX 3.0 • PCIe 5.0 • Vỏ Nhôm Aura Sync',
        images: [
            'assets/image/linh-kien/psu_rog1000.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'ROG STRIX 1000W Aura Edition', extraPrice: 0 }
        ],
        gifts: [
            'Tặng dây 12VHPWR 600W zin',
            'Bảo hành chính hãng 120 tháng (10 năm)'
        ],
        specs: {
            'Công suất': '1000W • 80 PLUS Gold',
            'Chuẩn': 'ATX 3.0 • Full Modular • Cáp bọc dù mềm',
            'Quạt': '135mm Axial-tech Zero dB • Hỗ trợ Aura Sync RGB'
        },
        description: `
            <p><strong>ASUS ROG STRIX 1000W Aura Edition</strong> dùng vỏ nhôm làm bộ tản nhiệt cỡ lớn giúp kéo mượt RTX 4090 / 4080 Super cực kỳ êm ái.</p>
        `
    },
    {
        id: 'SP57',
        sku: 'TZ-2026-PSU-A750GL',
        name: 'Nguồn Máy Tính MSI MAG A750GL PCIE5 750W 80 Plus Gold Full Modular',
        brand: 'MSI',
        category: 'linh-kien',
        subCategory: 'lk-psu',
        components: ['psu'],
        badge: 'sale',
        flashSale: true,
        price: 2690000,
        oldPrice: 3090000,
        costPrice: 2180000,
        stock: 22,
        rating: 0,
        reviewCount: 0,
        specsSummary: '750W • 80 Plus Gold • ATX 3.0 • Đầu Cắm Vàng Chống Lỏng 12VHPWR',
        images: [
            'assets/image/linh-kien/psu_msi_a750gl.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'MSI A750GL 750W Gold', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng MSI 84 tháng (7 năm)'
        ],
        specs: {
            'Công suất thực': '750W • 80 PLUS Gold',
            'Chuẩn': 'ATX 3.0 PCIe 5.0 (Đầu cắm 12VHPWR màu vàng nhận biết gắn khít)',
            'Kích thước': 'Gọn 140mm dễ đi dây mọi loại vỏ case'
        },
        description: `
            <p><strong>MSI MAG A750GL PCIE5</strong> có đầu cắm nguồn GPU 16-pin tô màu vàng giúp người dùng dễ dàng nhận biết đã cắm chặt an toàn tuyệt đối.</p>
        `
    },
    {
        id: 'SP58',
        sku: 'TZ-2026-PSU-GX850',
        name: 'Nguồn Máy Tính Seasonic Focus GX-850 ATX 3.0 850W 80 Plus Gold',
        brand: 'Seasonic',
        category: 'linh-kien',
        subCategory: 'lk-psu',
        components: ['psu'],
        badge: 'new',
        flashSale: false,
        price: 3590000,
        oldPrice: 3990000,
        costPrice: 2950000,
        stock: 14,
        rating: 0,
        reviewCount: 0,
        specsSummary: '850W • 80 Plus Gold • Tụ Nhật 100% • ATX 3.0 • Bảo Hành 10 Năm',
        images: [
            'assets/image/linh-kien/psu_seasonic_gx850.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'Focus GX-850 ATX 3.0', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng 120 tháng (10 năm)'
        ],
        specs: {
            'Công suất': '850W • 80 PLUS Gold',
            'Linh kiện': '100% Tụ điện Nhật Bản 105°C siêu bền',
            'Quạt': '135mm FDB (Fluid Dynamic Bearing) Hybrid Silent Mode'
        },
        description: `
            <p><strong>Seasonic Focus GX-850 ATX 3.0</strong> mang uy tín huyền thoại từ thương hiệu nguồn hàng đầu thế giới với điện áp siêu sạch và bảo hành 10 năm.</p>
        `
    },
    {
        id: 'SP59',
        sku: 'TZ-2026-PSU-MWE650',
        name: 'Nguồn Máy Tính Cooler Master MWE Gold 650 V2 650W 80 Plus Gold',
        brand: 'Cooler Master',
        category: 'linh-kien',
        subCategory: 'lk-psu',
        components: ['psu'],
        badge: 'sale',
        flashSale: false,
        price: 1890000,
        oldPrice: 2190000,
        costPrice: 1520000,
        stock: 26,
        rating: 0,
        reviewCount: 0,
        specsSummary: '650W • 80 Plus Gold • Full Modular • Tối Ưu Cho RTX 4060 / 4060 Ti',
        images: [
            'assets/image/linh-kien/psu_cm_650w.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'MWE 650W V2 Gold', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng 60 tháng'
        ],
        specs: {
            'Công suất': '650W • 80 PLUS Gold (>90%)',
            'Cáp nguồn': 'Full Modular dẹt đen mềm',
            'Quạt': '120mm HDB êm ái'
        },
        description: `
            <p><strong>Cooler Master MWE Gold 650 V2</strong> đạt chuẩn hiệu suất 80 Plus Gold Full Modular với mức giá dễ chịu cho PC Gaming tầm trung.</p>
        `
    },
    {
        id: 'SP60',
        sku: 'TZ-2026-PSU-RM1000X',
        name: 'Nguồn Máy Tính Corsair RM1000x Shift 1000W 80 Plus Gold ATX 3.0',
        brand: 'Corsair',
        category: 'linh-kien',
        subCategory: 'lk-psu',
        components: ['psu'],
        badge: 'new',
        flashSale: false,
        price: 4890000,
        oldPrice: 5490000,
        costPrice: 4100000,
        stock: 10,
        rating: 0,
        reviewCount: 0,
        specsSummary: '1000W • 80 Plus Gold • Đầu Cắm Cạnh Bên Dễ Đi Dây • ATX 3.0',
        images: [
            'assets/image/linh-kien/psu_rm1000x.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'RM1000x Shift Đen 1000W', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng Corsair 120 tháng (10 năm)'
        ],
        specs: {
            'Công suất': '1000W • 80 PLUS Gold',
            'Thiết kế độc quyền': 'Cổng Modular xoay sang hông phải giúp cắm/rút dây dễ dàng',
            'Linh kiện': '100% Tụ Nhật 105°C • Chuẩn ATX 3.0 PCIe 5.0'
        },
        description: `
            <p><strong>Corsair RM1000x Shift</strong> xoay toàn bộ cổng cắm Modular sang cạnh bên giúp tháo lắp nâng cấp dây nguồn chỉ trong vài giây không cần tháo PSU.</p>
        `
    },
    {
        id: 'SP61',
        sku: 'TZ-2026-CASE-H6FLOW',
        name: 'Vỏ Case NZXT H6 Flow RGB Dual-Chamber Tempered Glass (Đen)',
        brand: 'NZXT',
        category: 'linh-kien',
        subCategory: 'lk-case',
        components: ['case'],
        badge: 'hot',
        flashSale: false,
        price: 3190000,
        oldPrice: 3590000,
        costPrice: 2620000,
        stock: 12,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Bể Cá Góc Vát 2 Khoang • Kèm 3 Fan F120 RGB Core • Rad 360mm',
        images: [
            'assets/image/linh-kien/case_nzxt_h6.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'NZXT H6 Flow RGB (Đen)', extraPrice: 0 }
        ],
        gifts: [
            'Miễn phí lắp đặt & đi dây giấu cáp khi build PC',
            'Bảo hành 24 tháng'
        ],
        specs: {
            'Kiểu dáng': 'Mid-Tower Dual-Chamber kính cường lực không viền',
            'Quạt đi kèm': '3x Quạt 120mm RGB lắp góc nghiêng thổi thẳng VGA',
            'Tản nhiệt nước hỗ trợ': 'Trên nóc tối đa 360mm • GPU dài tới 365mm'
        },
        description: `
            <p><strong>NZXT H6 Flow RGB</strong> sở hữu thiết kế kính bể cá vát góc 45° độc đáo giúp thổi gió mát trực tiếp vào card đồ họa đồng thời khoe trọn bộ PC.</p>
        `
    },
    {
        id: 'SP62',
        sku: 'TZ-2026-CASE-GT502',
        name: 'Vỏ Case ASUS TUF Gaming GT502 Horizon Dual-Chamber (Đen)',
        brand: 'ASUS',
        category: 'linh-kien',
        subCategory: 'lk-case',
        components: ['case'],
        badge: 'new',
        flashSale: false,
        price: 3890000,
        oldPrice: 4390000,
        costPrice: 3200000,
        stock: 9,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Dual-Chamber Không Cột Kính • Gắn Tới 13 Fan • Hỗ Trợ 3 Rad 360mm',
        images: [
            'assets/image/linh-kien/case_tuf_gt502.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'TUF GT502 Horizon (Đen)', extraPrice: 0 }
        ],
        gifts: [
            'Tặng kèm giá dựng dọc VGA + quai vải dù TUF',
            'Bảo hành 24 tháng'
        ],
        specs: {
            'Kiểu dáng': 'Dual-Chamber Panorama Không Trụ Góc',
            'Khả năng làm mát': 'Hỗ trợ tới 13 quạt & tối đa 3 Radiator 360mm',
            'Tiện ích': '2 quai xách chịu tải 30kg, kính tháo nhanh chỉ 1 nút bấm'
        },
        description: `
            <p><strong>ASUS TUF GT502 Horizon</strong> bỏ hoàn toàn cột trụ góc giữa 2 mặt kính để khoe trọn 100% nội thất PC cao cấp với không gian đi dây cực rộng.</p>
        `
    },
    {
        id: 'SP63',
        sku: 'TZ-2026-CASE-M100R',
        name: 'Vỏ Case MSI MAG PANO M100R PZ Bể Cá Kèm 4 Fan ARGB (Đen)',
        brand: 'MSI',
        category: 'linh-kien',
        subCategory: 'lk-case',
        components: ['case'],
        badge: 'sale',
        flashSale: true,
        price: 2290000,
        oldPrice: 2690000,
        costPrice: 1820000,
        stock: 19,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'mATX Bể Cá Kính 270° • Sẵn 4 Fan ARGB • Hỗ Trợ Main Giấu Dây PZ',
        images: [
            'assets/image/linh-kien/case_msi_pano.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'MAG PANO M100R Đen (Kèm 4 Fan)', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng MSI 24 tháng'
        ],
        specs: {
            'Chuẩn Mainboard': 'Micro-ATX / Mini-ITX (Hỗ trợ Main giấu dây ngược Project Zero)',
            'Quạt đi kèm': '4x Fan 120mm ARGB (3 fan thổi đảo chiều + 1 fan sau) + Hub ARGB',
            'Chiều dài VGA': 'Lên tới 390mm • Hỗ trợ tản nước 360mm trên nóc'
        },
        description: `
            <p><strong>MSI MAG PANO M100R PZ</strong> đã gắn sẵn 4 quạt ARGB kèm mạch điều khiển và kính 270° cực kỳ đẹp mắt trong tầm giá hơn 2 triệu.</p>
        `
    },
    {
        id: 'SP64',
        sku: 'TZ-2026-CASE-5000D',
        name: 'Vỏ Case Corsair 5000D Airflow Mid-Tower ATX Tempered Glass (Trắng)',
        brand: 'Corsair',
        category: 'linh-kien',
        subCategory: 'lk-case',
        components: ['case'],
        badge: 'new',
        flashSale: false,
        price: 3590000,
        oldPrice: 4090000,
        costPrice: 2950000,
        stock: 10,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Full ATX Rộng Rãi • Màu Trắng Tinh Tế • Hỗ Trợ Tới 10 Quạt / Rad 360',
        images: [
            'assets/image/linh-kien/case_corsair_5000d.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: '5000D Airflow Trắng (Kèm 2 Fan)', extraPrice: 0 }
        ],
        gifts: [
            'Tặng bộ dây rút quản lý cáp Corsair',
            'Bảo hành chính hãng 24 tháng'
        ],
        specs: {
            'Chuẩn kích thước': 'Mid-Tower Cỡ Lớn (Mini-ITX tới E-ATX)',
            'Khả năng lắp tản': 'Cùng lúc gắn được Radiator 360mm ở mặt trước, nóc và hông',
            'VGA tối đa': '420mm (Lắp thoải mái RTX 4090)'
        },
        description: `
            <p><strong>Corsair 5000D Airflow White</strong> dành cho cấu hình Workstation hoặc PC Gaming Full Trắng cần nhiều không gian tản nhiệt nước AIO 360mm.</p>
        `
    },
    {
        id: 'SP65',
        sku: 'TZ-2026-CASE-TD500V2',
        name: 'Vỏ Case Cooler Master MasterBox TD500 Mesh V2 ARGB (Đen)',
        brand: 'Cooler Master',
        category: 'linh-kien',
        subCategory: 'lk-case',
        components: ['case'],
        badge: 'sale',
        flashSale: false,
        price: 2190000,
        oldPrice: 2590000,
        costPrice: 1760000,
        stock: 17,
        rating: 0,
        reviewCount: 0,
        specsSummary: 'Mặt Lưới 3D Đa Giác • Kèm 3 Fan CF120 ARGB • USB-C Mặt Trước',
        images: [
            'assets/image/linh-kien/case_cm_td500.svg'
        ],
        avatarIndex: 0,
        configs: [
            { label: 'TD500 Mesh V2 ARGB (Đen)', extraPrice: 0 }
        ],
        gifts: [
            'Bảo hành chính hãng Cooler Master 24 tháng'
        ],
        specs: {
            'Chuẩn kích thước': 'Mid-Tower (Hỗ trợ Mini-ITX, mATX, ATX, E-ATX)',
            'Quạt đi kèm': '3x Quạt 120mm CF120 ARGB + Controller',
            'Chiều dài GPU': 'Tối đa 410mm • Nóc tháo rời dễ lắp Rad 360mm'
        },
        description: `
            <p><strong>Cooler Master TD500 Mesh V2</strong> gây ấn tượng với mặt trước lưới đa giác 3D tản gió tối đa và phần nóc tháo rời tiện lợi khi lắp tản nhiệt nước.</p>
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
            <p>Ngoài ra, khách hàng tại TP. Trà Vinh được hỗ trợ kỹ thuật viên đến kiểm tra bảo hành tận nơi hoàn toàn miễn phí, và tiếp nhận gửi bảo hành hỏa tốc trên toàn quốc.</p>
        `
    }
];

const FAQ_DATA = [
    {
        question: 'Thời gian giao hàng tại T-ZONE mất bao lâu?',
        answer: 'Đối với khu vực nội thành TP. Trà Vinh, T-ZONE giao hàng hỏa tốc trong vòng 2 giờ. Các tỉnh thành khác trên toàn quốc nhận hàng sau 1 – 3 ngày làm việc và được miễn phí vận chuyển với đơn hàng từ 5.000.000₫.'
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
