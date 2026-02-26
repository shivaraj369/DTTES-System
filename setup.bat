@echo off
REM STTES Complete System Setup & Deployment Script for Windows
REM Automates backend and frontend setup for development and production

setlocal enabledelayedexpansion

REM Color codes (Windows 10+)
set "GREEN=[92m"
set "BLUE=[94m"
set "RED=[91m"
set "YELLOW=[93m"
set "NC=[0m"

REM Utility functions
set "print_step=echo %BLUE%==== %1 ====%NC%"
set "print_success=echo %GREEN%✓ %1%NC%"
set "print_error=echo %RED%✗ %1%NC%"
set "print_warning=echo %YELLOW%⚠ %1%NC%"

:main
if "%1%"=="" goto dev
if "%1%"=="check" goto check_prereq
if "%1%"=="backend" goto setup_backend
if "%1%"=="frontend" goto setup_frontend
if "%1%"=="database" goto setup_database
if "%1%"=="dev" goto dev
if "%1%"=="docker" goto docker_setup
if "%1%"=="build" goto build_prod
if "%1%"=="clean" goto clean
if "%1%"=="help" goto show_help
echo Unknown option: %1
goto show_help

:check_prereq
echo %BLUE%==== Checking Prerequisites ====%NC%

REM Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo %RED%✗ Node.js is not installed%NC%
  exit /b 1
)
for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo %GREEN%✓ Node.js %NODE_VERSION% found%NC%

REM Check npm
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo %RED%✗ npm is not installed%NC%
  exit /b 1
)
for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
echo %GREEN%✓ npm %NPM_VERSION% found%NC%

REM Check PostgreSQL
where psql >nul 2>nul
if %ERRORLEVEL% EQU 0 (
  for /f "tokens=*" %%i in ('psql --version') do set PG_VERSION=%%i
  echo %GREEN%✓ PostgreSQL found: %PG_VERSION%%NC%
) else (
  echo %YELLOW%⚠ PostgreSQL not found%NC%
)
goto :eof

:setup_backend
call :check_prereq
echo %BLUE%==== Setting up Backend (Node.js + Express) ====%NC%

cd backend

if not exist "node_modules" (
  echo %BLUE%==== Installing backend dependencies ====%NC%
  call npm install
  echo %GREEN%✓ Backend dependencies installed%NC%
) else (
  echo %YELLOW%⚠ node_modules already exists%NC%
)

if not exist ".env" (
  if exist ".env.example" (
    copy .env.example .env
    echo %GREEN%✓ .env file created%NC%
  ) else (
    echo %YELLOW%⚠ Please create .env file with database credentials%NC%
  )
) else (
  echo %GREEN%✓ .env file already exists%NC%
)

echo %BLUE%==== Building TypeScript ====%NC%
call npm run build
echo %GREEN%✓ Backend build complete%NC%

cd ..
goto :eof

:setup_frontend
call :check_prereq
echo %BLUE%==== Setting up Frontend (React) ====%NC%

cd web-admin

if not exist "node_modules" (
  echo %BLUE%==== Installing frontend dependencies ====%NC%
  call npm install
  echo %GREEN%✓ Frontend dependencies installed%NC%
) else (
  echo %YELLOW%⚠ node_modules already exists%NC%
)

if not exist ".env" (
  (
    echo REACT_APP_API_URL=http://localhost:5000
  ) > .env
  echo %GREEN%✓ .env file created%NC%
)

cd ..
goto :eof

:setup_database
echo %BLUE%==== Setting up Database (PostgreSQL) ====%NC%

where psql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo %YELLOW%⚠ PostgreSQL not available%NC%
  exit /b 0
)

set /p DB_HOST="Database Host [localhost]: " || set DB_HOST=localhost
set /p DB_PORT="Database Port [5432]: " || set DB_PORT=5432
set /p DB_NAME="Database Name [dttes_db]: " || set DB_NAME=dttes_db
set /p DB_USER="Database User [postgres]: " || set DB_USER=postgres

cd backend

echo %BLUE%==== Running database migrations ====%NC%
call npm run migrate
echo %GREEN%✓ Database migrations complete%NC%

cd ..
goto :eof

:dev
call :check_prereq
call :setup_backend
call :setup_frontend
call :setup_database

echo %GREEN%
echo ====================================
echo STTES Development Setup Complete!
echo ====================================
echo %NC%
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Test credentials:
echo   Email: officer@police.gov
echo   Password: securePassword123
echo.
echo Starting servers...
echo.

cd backend
echo %BLUE%Starting Backend Server...%NC%
start cmd /k "npm run dev"

cd ../web-admin
echo %BLUE%Starting Frontend Server...%NC%
start cmd /k "set REACT_APP_API_URL=http://localhost:5000 && npm start"

cd ..
goto :eof

:docker_setup
where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo %RED%✗ Docker is not installed%NC%
  exit /b 1
)

echo %BLUE%==== Setting up Docker Containers ====%NC%

where docker-compose >nul 2>nul
if %ERRORLEVEL% EQU 0 (
  echo %BLUE%Starting containers with Docker Compose...%NC%
  docker-compose up -d
  echo %GREEN%✓ Containers started%NC%
) else (
  echo %YELLOW%⚠ docker-compose not found%NC%
  echo %BLUE%Building Docker images...%NC%
  docker build -t sttes-backend ./backend
  docker build -t sttes-frontend ./web-admin
  echo %GREEN%✓ Docker images built%NC%
)
goto :eof

:build_prod
call :check_prereq
echo %BLUE%==== Building for Production ====%NC%

cd backend
echo %BLUE%Building backend...%NC%
call npm run build
echo %GREEN%✓ Backend build complete%NC%
cd ..

cd web-admin
echo %BLUE%Building frontend...%NC%
set REACT_APP_API_URL=/api
call npm run build
echo %GREEN%✓ Frontend build complete%NC%
cd ..

echo %GREEN%
echo Production builds ready!
echo Backend: backend\dist\
echo Frontend: web-admin\build\
echo %NC%
goto :eof

:clean
echo %BLUE%==== Cleaning Build Artifacts ====%NC%

if exist "backend\node_modules" rmdir /s /q "backend\node_modules"
if exist "backend\dist" rmdir /s /q "backend\dist"
if exist "web-admin\node_modules" rmdir /s /q "web-admin\node_modules"
if exist "web-admin\build" rmdir /s /q "web-admin\build"

echo %GREEN%✓ Cleaned successfully%NC%
goto :eof

:show_help
echo %GREEN%STTES - Smart Transparent Traffic Enforcement System%NC%
echo %BLUE%Setup ^& Deployment Script%NC%
echo.
echo Usage: setup.bat [option]
echo.
echo Options:
echo   check      - Check prerequisites only
echo   backend    - Setup backend only
echo   frontend   - Setup frontend only
echo   database   - Setup database only
echo   dev        - Full development setup + start servers
echo   docker     - Setup and start with Docker
echo   build      - Build for production
echo   clean      - Remove node_modules and build artifacts
echo   help       - Show this help message
echo.
echo Examples:
echo   setup.bat dev              # Setup everything and start dev servers
echo   setup.bat docker           # Run with Docker
echo   setup.bat build            # Build for production
echo.
goto :eof
