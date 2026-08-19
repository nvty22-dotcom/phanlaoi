# 📤 Hướng Dẫn Tải Lên GitHub

## 🔴 LƯU Ý: GIT KHÔNG ĐƯỢC CÀI ĐẶT

Hệ thống hiện tại chưa có Git. Bạn có 2 lựa chọn:

---

## 🟢 LỰA CHỌN 1: Cài Git rồi Upload (Khuyến nghị)

### Bước 1: Cài Git
1. Tải Git từ: https://git-scm.com/download/win
2. Cài đặt với mặc định (Next → Next → Finish)
3. Sau khi cài xong, chạy lại file `upload-github.bat`

### Bước 2: Chạy Script Upload
Mở thư mục dự án và chạy:
```
D:\laptrinhtrochoi\phanlaoirac\upload-github.bat
```

### Bước 3: Nhập thông tin GitHub
- Username: `nvty22-dotcom`
- Password: Tạo Personal Access Token tại https://github.com/settings/tokens

---

## 🟡 LỰA CHỌN 2: Upload Thủ Công Qua Web

### Cách 1: Dùng GitHub Website
1. Mở trình duyệt, truy cập: https://github.com/nvty22-dotcom/phanlaoi
2. Click **"Upload files"**
3. Kéo thả các file/folder sau vào:

**📁 Files cần upload:**

```
├── index.html
├── manifest.json
├── sw.js
├── README.md
├── .gitignore
├── games/
│   ├── index.html
│   └── 04_mn_phan_loai_rac/
│       ├── index.html
│       └── game_01_Bat_dau.html
└── backend/
    ├── Code_v2.gs
    ├── HƯỚNG_DẪN_CONNECT.md
    └── test_gs.html
```

4. Click **"Commit changes"**

### Cách 2: Dùng Desktop App
1. Tải GitHub Desktop: https://desktop.github.com/
2. Clone repo: `https://github.com/nvty22-dotcom/phanlaoi.git`
3. Copy toàn bộ folder `phanlaoirac` vào thư mục repo
4. Commit và Push

---

## 📋 DANH SÁCH FILE CẦN UPLOAD

| File/Folder | Kích thước | Mô tả |
|-------------|------------|-------|
| `index.html` | 78 lines | PWA entry point |
| `manifest.json` | 26 lines | PWA configuration |
| `sw.js` | 120 lines | Service Worker |
| `games/index.html` | 111 lines | Game library hub |
| `games/04_mn_phan_loai_rac/index.html` | 162 lines | Category page |
| `games/04_mn_phan_loai_rac/game_01_Bat_dau.html` | 1331 lines | **Main game file** |
| `backend/Code_v2.gs` | 431 lines | Apps Script backend |
| `README.md` | 139 lines | Documentation |
| `.gitignore` | 33 lines | Git ignore rules |

---

## ✅ KIỂM TRA SAU KHI UPLOAD

1. Truy cập: https://github.com/nvty22-dotcom/phanlaoi
2. Kiểm tra có đầy đủ files không
3. Clone về test thử:
   ```bash
   git clone https://github.com/nvty22-dotcom/phanlaoi.git
   ```
4. Mở `index.html` trong trình duyệt để kiểm tra

---

## 🎯 FILES QUAN TRỌNG NHẤT

**Phải có để game chạy:**
- ✅ `index.html`
- ✅ `manifest.json`
- ✅ `sw.js`
- ✅ `games/04_mn_phan_loai_rac/game_01_Bat_dau.html`

**Tùy chọn (tài liệu):**
- `backend/Code_v2.gs` - Cho Google Sheets integration
- `README.md` - Hướng dẫn sử dụng

---

## 🆘 HỖ TRỢ

Nếu gặp lỗi khi upload:
1. Kiểm tra username/password (dùng PAT)
2. Đảm bảo có quyền write vào repo
3. Kiểm tra kết nối internet
