# 🚀 Hướng Dẫn Upload Nhanh Lên GitHub

## Phương Pháp Nhanh Nhất (3 Phút)

### Bước 1: Tạo Archive
1. Mở file explorer, vào thư mục: `D:\laptrinhtrochoi\phanlaoirac`
2. Chuột phải → **Send to** → **Compressed (zipped) folder**
3. Đặt tên: `phanlaoi.zip`

### Bước 2: Upload Lên GitHub
1. Mở: https://github.com/nvty22-dotcom/phanlaoi
2. Click **"Upload files"**
3. Kéo thả `phanlaoi.zip` vào
4. Click **"Commit changes"**

### Bước 3: Giải Nén Trên GitHub
1. Click vào file `phanlaoi.zip` vừa upload
2. Click **"Download"** → đổi tên thành `.zip`
3. Upload lại file `.zip` đó
4. GitHub sẽ hỏi **"Extract?"** → Click **"Extract"**
5. Xóa file `phanlaoi.zip` đi

✅ **Hoàn thành!**

---

## 📁 Cấu Trúc File Sau Khi Upload

```
phanlaoi/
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

---

## ⚡ Alternative: Dùng GitHub CLI (Nếu Đã Cài)

```bash
# Mở PowerShell/CMD
cd D:\laptrinhtrochoi\phanlaoirac
gh repo create phanlaoi --public --source=. --push
```

---

## 🔗 Link Repo

https://github.com/nvty22-dotcom/phanlaoi
