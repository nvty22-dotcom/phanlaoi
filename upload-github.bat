@echo off
chcp 65001 >nul
title Tải Lên GitHub - Bé Phân Loại Rác
color 0A

echo ============================================================
echo    🎮 BÉ PHÂN LOẠI RÁC - TẢI LÊN GITHUB
echo ============================================================
echo.
echo  Repository: https://github.com/nvty22-dotcom/phanlaoi.git
echo.

:: Check for git in common locations
set GIT_PATH=
if exist "C:\Program Files\Git\bin\git.exe" set GIT_PATH="C:\Program Files\Git\bin\git.exe"
if exist "C:\Program Files (x86)\Git\bin\git.exe" set GIT_PATH="C:\Program Files (x86)\Git\bin\git.exe"
if exist "C:\Git\bin\git.exe" set GIT_PATH="C:\Git\bin\git.exe"
if exist "%USERPROFILE%\AppData\Local\Programs\Git\bin\git.exe" set GIT_PATH="%USERPROFILE%\AppData\Local\Programs\Git\bin\git.exe"

if "%GIT_PATH%"=="" (
    echo [ERROR] Không tìm thấy Git!
    echo.
    echo Vui lòng cài đặt Git từ: https://git-scm.com/download/win
    echo Sau khi cài đặt, chạy lại file này.
    echo.
    pause
    exit /b 1
)

echo [OK] Tìm thấy Git tại: %GIT_PATH%
echo.

:: Navigate to project folder
cd /d "D:\laptrinhtrochoi\phanlaoirac"
echo [INFO] Thư mục dự án: %cd%
echo.

:: Initialize git repository if not exists
if not exist ".git" (
    echo [STEP 1] Khởi tạo Git repository...
    "%GIT_PATH%\git.exe" init
    "%GIT_PATH%\git.exe" config user.email "nvty22-dotcom@example.com"
    "%GIT_PATH%\git.exe" config user.name "nvty22-dotcom"
    echo [OK] Đã khởi tạo
) else (
    echo [INFO] Git repository đã tồn tại
)
echo.

:: Add all files
echo [STEP 2] Thêm tất cả file vào Git...
"%GIT_PATH%\git.exe" add .
echo [OK] Đã thêm files
echo.

:: Check status
echo [STEP 3] Kiểm tra trạng thái...
"%GIT_PATH%\git.exe" status --short
echo.

:: Commit
echo [STEP 4] Tạo commit đầu tiên...
"%GIT_PATH%\git.exe" commit -m "Initial commit: Bé Phân Loại Rác - Educational Game v2.0"
if %errorlevel% equ 0 (
    echo [OK] Commit thành công!
) else (
    echo [INFO] Không có thay đổi mới để commit
)
echo.

:: Add remote
echo [STEP 5] Kết nối với GitHub...
"%GIT_PATH%\git.exe" remote remove origin 2>nul
"%GIT_PATH%\git.exe" remote add origin https://github.com/nvty22-dotcom/phanlaoi.git
echo [OK] Đã kết nối với repo: https://github.com/nvty22-dotcom/phanlaoi
echo.

:: Push to GitHub
echo [STEP 6] Đẩy lên GitHub...
echo.
echo IMPORTANT: Bạn cần đăng nhập GitHub
echo - Username: nvty22-dotcom
echo - Password: Personal Access Token (tạo tại https://github.com/settings/tokens)
echo.
pause
echo Đang đẩy...
"%GIT_PATH%\git.exe" push -u origin main
if %errorlevel% equ 0 (
    echo.
    echo ============================================================
    echo [SUCCESS] ✅ ĐÃ TẢI LÊN GITHUB THÀNH CÔNG!
    echo ============================================================
    echo.
    echo Repo URL: https://github.com/nvty22-dotcom/phanlaoi
    echo.
    echo Các file đã upload:
    echo   - index.html (PWA entry)
    echo   - manifest.json (PWA config)
    echo   - sw.js (Service Worker)
    echo   - games/index.html (Game hub)
    echo   - games/04_mn_phan_loai_rac/game_01_Bat_dau.html (Main game)
    echo   - backend/Code_v2.gs (Apps Script)
    echo   - README.md
    echo.
) else (
    echo.
    echo [ERROR] Đẩy không thành công!
    echo.
    echo Hướng dẫn khắc phục:
    echo 1. Kiểm tra username/password (dùng PAT thay vì password thường)
    echo 2. Kiểm tra quyền write đối với repo
    echo 3. Kiểm tra kết nối internet
    echo.
)

pause
