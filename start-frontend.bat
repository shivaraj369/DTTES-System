@echo off
cd /d c:\DTTES-System\web-admin
set REACT_APP_API_URL=http://192.168.1.118:5000/api
set REACT_APP_ENV=development
set NODE_ENV=development
set PORT=3000
echo Starting Frontend on port 3000...
call npm start
