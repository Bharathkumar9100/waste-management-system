@echo off
REM Installation and Development Setup Script
REM Smart Waste Management System

echo.
echo     ^^ Smart Waste Management System - Setup Script
echo     ==========================================
echo.

REM Check Node.js installation
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo X Node.js is not installed
    echo   Please install from https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo [OK] Node.js is installed: %NODE_VERSION%

REM Check npm installation
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo X npm is not installed
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
echo [OK] npm is installed: %NPM_VERSION%

echo.
echo Installing dependencies...
echo.

call npm install

if %errorlevel% neq 0 (
    echo X Installation failed!
    pause
    exit /b 1
)

echo.
echo ==========================================
echo Setup Complete! [DONE]
echo ==========================================
echo.
echo Available commands:
echo   npm start       - Start development server
echo   npm run dev     - Run with http-server
echo   npm run serve   - Run with live-server
echo.
echo Next steps:
echo   1. Update src/js/firebase-config.js with your credentials
echo   2. Update index.html with your Google Maps API key
echo   3. Create Firestore collections (see SETUP.md)
echo   4. Run: npm start
echo   5. Open http://localhost:8000 in browser
echo.
echo Documentation:
echo   - SETUP.md      - Detailed setup instructions
echo   - API.md        - Complete API documentation
echo   - QUICKSTART.md - Quick start guide
echo   - README.md     - Project overview
echo.
pause
