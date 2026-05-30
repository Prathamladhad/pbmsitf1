@echo off
title Teacher Dashboard Launcher
echo ===================================================
echo   Starting Accessible Teacher Dashboard
echo ===================================================
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed on this PC!
    echo Please install Node.js from https://nodejs.org/ and try again.
    echo.
    pause
    exit /b
)

:: Install packages if node_modules doesn't exist
if not exist node_modules (
    echo [INFO] Installing required dependencies...
    call npm install
)

:: Build production application
echo [INFO] Compiling production build for fast performance...
call npm run build

:: Start browser pointing to localhost
echo [INFO] Opening the application in your web browser...
start http://localhost:3001

:: Start the Next.js production server
echo [INFO] Starting the local server on port 3001...
echo Keep this window open while using the dashboard.
echo.
call npx next start -p 3001

pause
