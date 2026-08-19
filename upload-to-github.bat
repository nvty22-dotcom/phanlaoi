@echo off
chcp 65001 >nul
echo ========================================
echo  BÉ PHÂN LOẠI RÁC - UPLOAD TO GITHUB
echo ========================================
echo.

:: Check if git is installed
where git >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Git not found! Please install Git first.
    echo.
    echo Download Git from: https://git-scm.com/download/win
    echo.
    pause
    exit /b 1
)

echo [INFO] Git found:
git --version
echo.

:: Navigate to project folder
cd /d "D:\laptrinhtrochoi\phanlaoirac"
echo [INFO] Working directory: %cd%
echo.

:: Initialize git repository
echo [STEP 1] Initializing Git repository...
if not exist ".git" (
    git init
    echo [OK] Git repository initialized
) else (
    echo [INFO] Git repository already exists
)
echo.

:: Add all files
echo [STEP 2] Adding files to Git...
git add .
echo [OK] Files added
echo.

:: Check status
echo [STEP 3] Checking status...
git status
echo.

:: Commit
echo [STEP 4] Creating first commit...
git commit -m "Initial commit: Bé Phân Loại Rác - Educational Game Platform"
if %errorlevel% equ 0 (
    echo [OK] Commit successful!
) else (
    echo [WARN] No changes to commit or commit failed
)
echo.

:: Add remote
echo [STEP 5] Adding remote repository...
echo Your repo: https://github.com/nvty22-dotcom/phanlaoi.git
git remote add origin https://github.com/nvty22-dotcom/phanlaoi.git 2>nul
if %errorlevel% neq 0 (
    echo [INFO] Remote already exists, updating...
    git remote set-url origin https://github.com/nvty22-dotcom/phanlaoi.git
)
echo [OK] Remote added
echo.

:: Push to GitHub
echo [STEP 6] Pushing to GitHub...
echo.
echo IMPORTANT: You will be prompted for GitHub credentials
echo - Username: Your GitHub username
echo - Password: Your GitHub Personal Access Token (not password!)
echo.
echo To create a Personal Access Token:
echo 1. Go to https://github.com/settings/tokens
echo 2. Click "Generate new token (classic)"
echo 3. Select scopes: repo
echo 4. Click "Generate token"
echo 5. Copy the token and use it as password
echo.
git push -u origin main
if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo [SUCCESS] Project uploaded to GitHub!
    echo ========================================
    echo.
    echo Repo URL: https://github.com/nvty22-dotcom/phanlaoi
    echo.
) else (
    echo.
    echo [ERROR] Push failed. Check your credentials.
    echo.
    echo Troubleshooting:
    echo 1. Make sure you have write access to the repo
    echo 2. Use Personal Access Token as password (not your GitHub password)
    echo 3. Check if the repo exists on GitHub
    echo.
)

pause
