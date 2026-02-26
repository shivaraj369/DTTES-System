@echo off
cd C:\DTTES-System\backend
set PATH=C:\Program Files\nodejs;%PATH%
echo Building TypeScript...
call node node_modules\typescript\bin\tsc
if %ERRORLEVEL% NEQ 0 (
    echo Compilation failed!
    pause
    exit /b 1
)
echo Build successful! Starting server...
node dist\index.js
pause
