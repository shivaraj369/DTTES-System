@echo off
setlocal enabledelayedexpansion

echo ================================================
echo STTES - BACKEND ONLY
echo ================================================

cd /d c:\DTTES-System\backend

set BACKEND_HOST=0.0.0.0
set NODE_ENV=development
set PORT=5000

echo Starting Backend API on port 5000...
echo IP: 192.168.1.118:5000/api

npm start
