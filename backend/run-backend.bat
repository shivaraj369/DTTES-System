@echo off
cd C:\DTTES-System\backend
set PATH=C:\Program Files\nodejs;%PATH%
node node_modules\ts-node\dist\index.js src\index.ts
