@echo off
REM ========================================
REM STTES Network Live Server Setup
REM Starts both backend and frontend for network access
REM ========================================

cls
echo.
echo ============================================
echo  STTES - NETWORK LIVE SERVER
echo ============================================
echo.

REM Get IP address
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /C:"IPv4 Address"') do set "IP=%%a"
set "IP=%IP:  =%"
set "IP=%IP: =%"

echo Your Computer IP: %IP%
echo.
echo Access from any phone:
echo  - Officer: http://%IP%:3000/officer
echo  - Admin:   http://%IP%:3000/admin
echo  - API:     http://%IP%:5000/api
echo.

REM Check if already running
netstat -ano | findstr :3000 >nul
if %errorlevel% equ 0 (
    echo WARNING: Port 3000 already in use!
    echo Run this command to kill it:
    echo   netstat -ano | findstr :3000
    echo   taskkill /PID [PID] /F
    echo.
)

netstat -ano | findstr :5000 >nul
if %errorlevel% equ 0 (
    echo WARNING: Port 5000 already in use!
    echo.
)

echo Starting STTES Network Server...
echo.

REM Create environment setup
setlocal enabledelayedexpansion

REM Start backend in new window
echo [1/2] Starting Backend API...
start "STTES Backend" cmd /k "cd /d %~dp0backend && set BACKEND_HOST=0.0.0.0 && npm run dev"
timeout /t 3 /nobreak

REM Start frontend in new window
echo [2/2] Starting Frontend...
start "STTES Frontend" cmd /k "cd /d %~dp0web-admin && set REACT_APP_API_URL=http://%IP%:5000/api && npm start"

echo.
echo ============================================
echo Network Server Started!
echo ============================================
echo.
echo Open on any phone connected to this WiFi:
echo   http://%IP%:3000/officer
echo   http://%IP%:3000/admin
echo.
echo Test Credentials:
echo   Officer: officer@example.com / password123
echo   Admin:   admin@example.com / admin123
echo.
echo Press any key to continue...
pause
