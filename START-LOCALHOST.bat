@echo off
title Brownstone Solar EPC - Local Dev Server
cd /d "%~dp0"

echo ============================================================
echo   Brownstone Solar EPC Company - Starting Localhost Server
echo ============================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js LTS from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Installing dependencies (first-time setup)...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] npm install failed. Check your internet connection.
        pause
        exit /b 1
    )
)

echo.
echo Starting Vite dev server and opening http://localhost:5173 ...
echo Keep this window open while testing the website.
echo.
call npm run dev -- --open
pause
