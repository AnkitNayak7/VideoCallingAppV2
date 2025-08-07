# Video Calling App - PowerShell Restart Script

Write-Host "🚀 Restart Video Calling App" -ForegroundColor Green

# Stop existing processes
Write-Host "🔄 Stopping existing processes..." -ForegroundColor Yellow
taskkill /f /im node.exe 2>$null
taskkill /f /im npm.cmd 2>$null

# Wait for processes to stop
Write-Host "⏳ Waiting for processes to stop..." -ForegroundColor Yellow
Start-Sleep -Seconds 2

# Start server
Write-Host "🌐 Starting server on port 3001..." -ForegroundColor Cyan
Start-Process -FilePath "cmd" -ArgumentList "/k", "npm run server" -WindowStyle Normal

# Wait for server to start
Write-Host "⏳ Waiting for server to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Start client
Write-Host "🌐 Starting client on port 3000..." -ForegroundColor Cyan
$env:PORT = "3000"
Start-Process -FilePath "cmd" -ArgumentList "/k", "cd client && set HOST=0.0.0.0 && set PORT=3000 && npm start" -WindowStyle Normal

# Wait for client to start
Write-Host "⏳ Waiting for client to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host "✅ App restarted successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Access URLs:" -ForegroundColor White
Write-Host "   - Local: http://localhost:3000" -ForegroundColor White
Write-Host "   - Network: http://192.168.29.139:3000" -ForegroundColor White
Write-Host ""
Write-Host "🎯 You can now access the app from other devices!" -ForegroundColor Green

Read-Host "Press Enter to continue..."

