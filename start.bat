@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title WealthGrid — Dev Server

echo ========================================
echo   WealthGrid — Starting Dev Server
echo ========================================
echo.

if not exist "node_modules\" (
    echo node_modules not found. Running npm install...
    call npm install
    if errorlevel 1 (
        echo.
        echo npm install failed. Press any key to exit.
        pause >nul
        exit /b 1
    )
    echo.
)

echo Opening http://localhost:3000 in 3 seconds...
echo Press Ctrl + C at any time to stop the server.
echo.

start "" /b cmd /c "timeout /t 3 /nobreak >nul && start "" http://localhost:3000"
call npm run dev
