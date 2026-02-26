@echo off
REM DTTES Cloud Deployment Helper
REM This script sets up GitHub and prepares for Vercel/Render deployment

echo.
echo ======================================
echo  DTTES Cloud Deployment Setup
echo ======================================
echo.

REM Check if git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Git is not installed. Download from https://git-scm.com
    pause
    exit /b 1
)

REM Initialize git if needed
if not exist .git (
    echo Initializing Git repository...
    git init
)

REM Configure git
echo.
echo Enter your GitHub email:
set /p GIT_EMAIL=
echo Enter your GitHub username (real name, not handle):
set /p GIT_NAME=

git config user.email "%GIT_EMAIL%"
git config user.name "%GIT_NAME%"

echo.
echo Staging files for GitHub...
git add .
git commit -m "Initial DTTES System commit - ready for cloud deployment"

echo.
echo ======================================
echo  NEXT STEPS
echo ======================================
echo.
echo 1. Go to https://github.com/new
echo 2. Create repository: DTTES-System (private)
echo 3. Copy the HTTPS URL from GitHub
echo 4. Run this command (paste your URL):
echo    git remote add origin https://github.com/USERNAME/DTTES-System.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo 5. After pushing, go to:
echo    - Render: https://dashboard.render.com
echo    - Vercel: https://vercel.com/dashboard
echo.
echo 6. Connect both and deploy! Follow CLOUD_DEPLOYMENT_GUIDE.md
echo.
pause
