@echo off
echo 🔧 Configuring Windows Firewall for Video Calling App...

echo 🌐 Adding firewall rule for client (port 3000)...
netsh advfirewall firewall add rule name="Video Calling App Client" dir=in action=allow protocol=TCP localport=3000

echo 🌐 Adding firewall rule for server (port 3001)...
netsh advfirewall firewall add rule name="Video Calling App Server" dir=in action=allow protocol=TCP localport=3001

echo ✅ Firewall rules added successfully!
echo.
echo 📋 Access URLs:
echo    - Server: http://192.168.29.139:3001
echo    - Client: http://192.168.29.139:3000
echo.
echo 🎯 You can now access the app from other devices on your network!
pause
