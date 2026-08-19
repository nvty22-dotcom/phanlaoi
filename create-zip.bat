@echo off
chcp 65001 >nul
title Tạo ZIP Upload Lên GitHub
color 0A

echo ============================================================
echo    📦 BÉ PHÂN LOẠI RÁC - TẠO FILE NHẰM UPLOAD GitHub
echo ============================================================
echo.

cd /d "D:\laptrinhtrochoi\phanlaoirac"

:: Create archive
echo [STEP 1] Đang tạo file zip...
powershell -Command "Compress-Archive -Path 'index.html','manifest.json','sw.js','README.md','.gitignore','games','backend' -DestinationPath 'phanlaoi.zip' -Force"
if %errorlevel% equ 0 (
    echo [OK] Đã tạo: phanlaoi.zip
) else (
    echo [ERROR] Không thể tạo zip file!
    pause
    exit /b 1
)
echo.

:: Get file size
for %%F in ("phanlaoi.zip") do (
    set size=%%~zF
    echo [INFO] Kích thước: !size! bytes
)
echo.

echo ============================================================
echo    📤 CÁCH UPLOAD LÊN GITHUB
echo ============================================================
echo.
echo  1. Mở trình duyệt và truy cập:
echo     https://github.com/nvty22-dotcom/phanlaoi
echo.
echo  2. Click nút "Upload files"
echo.
echo  3. Kéo thả file 'phanlaoi.zip' vào vùng upload
echo.
echo  4. Click "Commit changes"
echo.
echo  5. Trên GitHub web, click vào file zip vừa upload
echo     rồi click "Download" để tải về máy
echo.
echo  6. Upload lại file .zip đó, GitHub sẽ hỏi
echo     "Extract?" -> Click "Extract"
echo.
echo  7. Xóa file phanlaoi.zip đi
echo.
echo ============================================================
echo    ✅ HOÀN THÀNH!
echo ============================================================
echo.
echo Repo URL: https://github.com/nvty22-dotcom/phanlaoi
echo.
pause
