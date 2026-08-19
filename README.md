# 🎮 Bé Phân Loại Rác - Game Giáo Dục Môi Trường

Trò chơi giáo dục HTML5 tương tác cho trẻ mầm non (4-6 tuổi) về phân loại rác và bảo vệ môi trường.

## ✨ Tính Năng

- 🎯 **5 câu hỏi tình huống** với ảnh minh họa sinh động
- 🏆 **Bảng xếp hạng 3D Podium** với top 1-2-3
- 🔊 **Âm thanh Web Audio** - không cần file MP3
- 🗣️ **TTS Tiếng Việt** đọc câu hỏi tự động
- 📴 **PWA Offline** - chơi được không cần mạng
- 🌐 **Google Sheets Integration** - đồng bộ điểm số real-time
- 👨‍👩‍👧 **Quản trị giáo viên** - CRUD câu hỏi, quản lý học sinh
- 💾 **Xuất/import JSON** - backup dữ liệu
- 📥 **Tải HTML độc lập** - chép USB mang đi dạy

## 🚀 Cài Đặt

### Cách 1: Chạy locally
```bash
# Mở file index.html trong trình duyệt
# Hoặc dùng live server:
npx serve .
```

### Cách 2: Deploy lên hosting
Upload toàn bộ thư mục lên web host, truy cập `index.html`

## 📁 Cấu Trúc Dự Án

```
phanlaoi/
├── index.html              # Cổng PWA chuyển hướng
├── manifest.json           # Cấu hình PWA
├── sw.js                   # Service Worker (SWR strategy)
├── .gitignore
├── games/
│   ├── index.html          # Thư viện trò chơi
│   └── 04_mn_phan_loai_rac/
│       ├── index.html      # Trang danh mục chủ đề
│       └── game_01_Bat_dau.html  # 🎮 Game chính (1331 dòng)
└── backend/
    ├── Code_v2.gs          # Apps Script code
    ├── HƯỚNG_DẪN_CONNECT.md
    ├── test_gs.html        # Test connection
    └── README_FIX.md
```

## 🔧 Google Sheets Integration

### Bước 1: Tạo Google Sheet mới
1. Truy cập https://sheets.google.com
2. Tạo spreadsheet mới, đặt tên "Bé Phân Loại Rác"

### Bước 2: Mở Apps Script
1. Menu **Extensions** → **Apps Script**
2. Xóa code cũ, paste code từ `backend/Code_v2.gs`

### Bước 3: Deploy Web App
1. **Deploy** → **New deployment**
2. Type: **Web app**
3. Execute as: **Me**
4. **Who has access: Anyone** ⭐ QUAN TRỌNG
5. Click **Deploy** → Copy URL

### Bước 4: Sử Dụng
1. Mở game: `games/04_mn_phan_loai_rac/game_01_Bat_dau.html`
2. Nhấn **⚙️ Quản trị** → Tab **🌐 Google Sheet**
3. Dán URL → Klik **🧪 Kiểm Tra Kết Nối**

## 📝 Câu Hỏi Mẫu (5 câu)

| # | Câu Hỏi | Đáp Án |
|---|---------|--------|
| 1 | Vỏ chuối, cuống rau bỏ vào đâu? | Thùng rác hữu cơ |
| 2 | Chai nhựa, vỏ lon sữa có thể làm gì? | Tái chế lại |
| 3 | Ăn bánh xong, vứt vỏ ở đâu? | Bỏ vào thùng rác |
| 4 | Thấy rác rơi trên sân trường nên làm gì? | Nhặt bỏ vào thùng |
| 5 | Tiết kiệm nước giúp môi trường thế nào? | Xanh sạch đẹp |

## 🎨 Design System

- **Primary**: `#0284C7` (Xanh thiên thanh)
- **Accent**: `#F59E0B` (Vàng hổ phách)
- **Success**: `#10B981` (Emerald)
- **Danger**: `#EF4444` (Coral Red)
- **Font**: Nunito (Google Fonts)
- **Theme**: Glassmorphism + Tactile 3D buttons

## 📱 PWA Support

Game đã được cấu hình PWA:
- ✅ Installable trên desktop/mobile
- ✅ Chạy offline với Service Worker
- ✅ Fullscreen display mode
- ✅ Theme color matching

## 🔒 Bảo Mật

- Không lưu trữ thông tin cá nhân nhạy cảm
- Dữ liệu game lưu localStorage client-side
- Google Sheets chỉ lưu điểm số anonymized

## 📄 License

Educational Use - Miễn phí cho trường mầm non

## 👨‍💻 Development

### Thêm câu hỏi mới
1. Mở game → ⚙️ Quản trị → Tab ❓ Câu Hỏi
2. Điền form → Klik "💾 Lưu Câu Hỏi"

### Export game ra USB
1. klik **📥 Tải HTML** trong game
2. Chép file `.html` vào USB
3. Cắm USB và mở file trên máy khác

## 🆘 Troubleshooting

### Lỗi "Cannot read properties of undefined (reading 'parameter')"
→ Đảm bảo đã deploy đúng: **Who has access: Anyone**

### Điểm không hiện trên Sheet
→ Kiểm tra console browser (F12) và đảm bảo tab `Lich_Su_Diem` tồn tại

### Game không chạy offline
→ Kiểm tra Service Worker đã đăng ký chưa: F12 → Application → Service Workers

## 📞 Hỗ Trợ

- Zalo: https://zalo.me/0344724034
- Email: [your-email]@example.com

---

**Phát triển bởi:** AgnesCode Educational Team  
**Version:** 2.0  
**Updated:** 2024
