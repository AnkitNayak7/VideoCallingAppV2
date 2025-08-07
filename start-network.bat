@echo off
echo Starting Video Calling App with Network Access...
echo.

REM Check if PowerShell is available
powershell -Command "Get-Host" >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: PowerShell is not available on this system.
    echo Please install PowerShell or run the app manually.
    pause
    exit /b 1
)

REM Set environment variables for network access
set HOST=0.0.0.0
set PORT=3000

echo Starting server on 0.0.0.0:3001...
echo Starting client on 0.0.0.0:3000...
echo.

REM Run the PowerShell script
powershell -ExecutionPolicy Bypass -File "%~dp0start-network.ps1"

REM If the script exits with an error, pause to show the error
if %errorlevel% neq 0 (
    echo.
    echo Script exited with error code %errorlevel%
    pause
)
