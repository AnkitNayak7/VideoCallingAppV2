@echo off
echo Stopping Video Calling App...
echo.

REM Check if PowerShell is available
powershell -Command "Get-Host" >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: PowerShell is not available on this system.
    echo Please stop the app manually.
    pause
    exit /b 1
)

REM Run the PowerShell stop script
powershell -ExecutionPolicy Bypass -File "%~dp0stop-app.ps1"

echo.
echo App stopped. Press any key to exit.
pause >nul
