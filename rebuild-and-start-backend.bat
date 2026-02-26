@echo off
setlocal enabledelayedexpansion

echo ================================================
echo STTES - BACKEND REBUILD & START
echo ================================================

cd /d c:\DTTES-System\backend

echo [1/2] Building backend...
call npm run build

echo.
echo [2/2] Starting backend...

set BACKEND_HOST=0.0.0.0
set NODE_ENV=development
set PORT=5000

echo IP: 192.168.1.118:5000/api
echo.

npm start
