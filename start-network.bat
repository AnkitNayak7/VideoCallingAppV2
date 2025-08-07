@echo off
echo 🌐 Starting Video Calling App with Network Access...

echo 🔄 Stopping existing processes...
taskkill /f /im node.exe >nul 2>&1
taskkill /f /im npm.cmd >nul 2>&1

echo ⏳ Waiting for processes to stop...
timeout /t 2 /nobreak >nul

echo 🌐 Starting server on port 3001...
start "Server" cmd /k "npm run server"

echo ⏳ Waiting for server to start...
timeout /t 3 /nobreak >nul

echo 🌐 Starting client on port 3000 with network access...
start "Client" cmd /k "cd client && set HOST=0.0.0.0 && set PORT=3000 && npm start"

echo ⏳ Waiting for client to start...
timeout /t 5 /nobreak >nul

echo ✅ App started successfully!
echo.
echo 📋 Access URLs:
echo    - Local: http://localhost:3000
echo    - Network: http://192.168.29.139:3000
echo.
echo 🎯 You can now access the app from other devices!
pause
