@echo off
echo 🔍 Troubleshooting Video Calling App...

echo 📊 Checking if services are running...
netstat -ano | findstr ":3000\|:3001" >nul
if %errorlevel% equ 0 (
    echo ✅ Services are running on ports 3000/3001
) else (
    echo ❌ No services found on ports 3000/3001
    echo 💡 Start the app with: start-network.bat
)

echo.
echo 🔍 Testing network connectivity...
node test-connection.js

echo.
echo 📋 Common solutions:
echo 1. Run configure-firewall.bat as Administrator
echo 2. Ensure both devices are on the same network
echo 3. Check if ports 3000/3001 are available
echo 4. Restart the app with: restart-app.bat

pause

