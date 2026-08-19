@echo off
chcp 65001 >nul
title Tự Động Upload Lên GitHub - Bé Phân Loại Rác
color 0B

echo ============================================================
echo    🚀 TỰ ĐỘNG TẢI LÊN GITHUB
echo    Dự án: Bé Phân Loại Rác
echo    Repo: https://github.com/nvty22-dotcom/phanlaoi
echo ============================================================
echo.

:: Kiểm tra và cài đặt Git nếu cần
echo [STEP 1] Kiểm tra Git...
where git >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Git chưa được cài đặt
    echo.
    
    :: Thử tìm Git trong các vị trí phổ biến
    set "GIT_FOUND="
    if exist "C:\Program Files\Git\bin\git.exe" set "GIT_FOUND=C:\Program Files\Git\bin\git.exe"
    if exist "C:\Program Files (x86)\Git\bin\git.exe" set "GIT_FOUND=C:\Program Files (x86)\Git\bin\git.exe"
    if exist "C:\Git\bin\git.exe" set "GIT_FOUND=C:\Git\bin\git.exe"
    if exist "%USERPROFILE%\AppData\Local\Programs\Git\bin\git.exe" set "GIT_FOUND=%USERPROFILE%\AppData\Local\Programs\Git\bin\git.exe"
    
    if not "%GIT_FOUND%"=="" (
        echo [OK] Tìm thấy Git tại: %GIT_FOUND%
        set "GIT_CMD=%GIT_FOUND%"
    ) else (
        echo [WARN] Không tìm thấy Git!
        echo.
        echo Để upload lên GitHub, bạn cần cài Git:
        echo.
        echo 1. Tải Git từ: https://git-scm.com/download/win
        echo 2. Cài đặt với mặc định (Next → Next → Finish)
        echo 3. Chạy lại script này sau khi cài xong
        echo.
        echo HOẶC sử dụng cách upload thủ công (xem bên dưới)
        echo.
        pause
        goto :MANUAL_UPLOAD
    )
) else (
    echo [OK] Git đã cài đặt
    set "GIT_CMD=git"
)
echo.

:: Chuyển đến thư mục dự án
cd /d "D:\laptrinhtrochoi\phanlaoirac"
echo [INFO] Thư mục dự án: %cd%
echo.

:: Khởi tạo Git repository
echo [STEP 2] Khởi tạo Git repository...
if not exist ".git" (
    "%GIT_CMD%" init
    "%GIT_CMD%" config user.email "nvty22-dotcom@users.noreply.github.com"
    "%GIT_CMD%" config user.name "nvty22-dotcom"
    echo [OK] Đã khởi tạo repository
) else (
    echo [INFO] Repository đã tồn tại
)
echo.

:: Thêm tất cả files
echo [STEP 3] Thêm files vào Git...
"%GIT_CMD%" add .
echo [OK] Đã thêm tất cả files
echo.

:: Kiểm tra status
echo [STEP 4] Kiểm tra trạng thái...
"%GIT_CMD%" status --short
echo.

:: Commit
echo [STEP 5] Tạo commit đầu tiên...
"%GIT_CMD%" commit -m "Initial commit: Bé Phân Loại Rác - Educational Game v2.0

Tính năng:
- 5 câu hỏi giáo dục môi trường
- Bảng xếp hạng 3D Podium
- Google Sheets Integration
- PWA Offline support
- Web Audio + TTS Tiếng Việt

Files:
- index.html (PWA entry)
- manifest.json (PWA config)
- sw.js (Service Worker)
- games/*.html (Game pages)
- backend/*.gs (Apps Script)"

if %errorlevel% equ 0 (
    echo [OK] Commit thành công!
) else (
    echo [INFO] Không có thay đổi mới để commit
)
echo.

:: Thêm remote
echo [STEP 6] Kết nối với GitHub...
"%GIT_CMD%" remote remove origin 2>nul
"%GIT_CMD%" remote add origin https://github.com/nvty22-dotcom/phanlaoi.git
echo [OK] Đã kết nối với repo
echo.

:: Push lên GitHub
echo [STEP 7] Đẩy lên GitHub...
echo.
echo ========================================
echo  IMPORTANT: NHẬP THÔNG TIN GITHUB
echo ========================================
echo.
echo  Username: nvty22-dotcom
echo.
echo  Password: Personal Access Token (PAT)
echo  - Vào https://github.com/settings/tokens
echo  - Generate new token (classic)
echo  - Chọn scopes: repo
echo  - Click Generate token
echo  - Copy token và paste làm password
echo.
echo ========================================
echo.
pause

echo Đang đẩy code lên GitHub...
echo.
"%GIT_CMD%" push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo ============================================================
    echo    ✅ ĐÃ TẢI LÊN GITHUB THÀNH CÔNG!
    echo ============================================================
    echo.
    echo  Repo URL: https://github.com/nvty22-dotcom/phanlaoi
    echo.
    echo  Các files đã upload:
    "%GIT_CMD%" log --oneline -1
    echo.
) else (
    echo.
    echo ============================================================
    echo    ❌ Đẩy không thành công
    echo ============================================================
    echo.
    echo Hướng khắc phục:
    echo 1. Kiểm tra username/password
    echo 2. Đảm bảo có quyền write vào repo
    echo 3. Kiểm tra kết nối internet
    echo 4. Dùng PAT thay vì password thường
    echo.
)

goto :END

:MANUAL_UPLOAD
echo.
echo ============================================================
echo    📤 HƯỚNG DẪN UPLOAD THỦ CÔNG
echo ============================================================
echo.
echo  Cách 1: Dùng GitHub Website
echo  --------------------------------
echo  1. Mở: https://github.com/nvty22-dotcom/phanlaoi
echo  2. Click "Upload files"
echo  3. Kéo thả file phanlaoi.zip (đã tạo sẵn)
echo  4. Click "Commit changes"
echo  5. Click vào file zip → Download → Upload lại → Extract
echo.
echo  Cách 2: Dùng GitHub Desktop
echo  --------------------------------
echo  1. Tải: https://desktop.github.com/
echo  2. Clone repo về máy
echo  3. Copy folder phanlaoirac vào repo
echo  4. Commit và Push
echo.
echo  File ZIP đã tạo tại:
echo  D:\laptrinhtrochoi\phanlaoi.zip
echo.

:END
echo.
echo Nhấn bất kỳ phím nào để thoát...
pause >nul
