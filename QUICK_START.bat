@echo off
setlocal enabledelayedexpansion

echo ================================================
echo STTES - COMPLETE NETWORK STARTUP
echo ================================================
echo.

:: Kill any existing processes
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM cmd.exe >nul 2>&1
timeout /T 2 >nul

:: Get IP address
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| find "IPv4"') do (
    set IP=%%a
)
set IP=%IP: =%

if "%IP%"=="" set IP=192.168.1.118

echo Your Network IP: %IP%
echo.

:: Start Backend
echo [1/3] Starting Backend API (Port 5000)...
cd /d c:\DTTES-System\backend
set BACKEND_HOST=0.0.0.0
set NODE_ENV=development
set PORT=5000
start "STTES Backend" cmd /k npm start

timeout /T 3 >nul

:: Start Frontend
echo [2/3] Starting Frontend (Port 3000)...
cd /d c:\DTTES-System\web-admin
set REACT_APP_API_URL=http://%IP%:5000/api
set REACT_APP_ENV=development
start "STTES Frontend" cmd /k npm start

timeout /T 2 >nul

echo.
echo ================================================
echo Network Server Started Successfully!
echo ================================================
echo.
echo Access from any phone on the same WiFi:
echo.
echo Officer Portal: http://%IP%:3000/officer
echo Admin Portal:   http://%IP%:3000/admin
echo.
echo Login Credentials:
echo   Officer: officer@example.com / password123
echo   Admin:   admin@example.com / admin123
echo.
echo ================================================
