# PowerShell script to start Video Calling App with network access

Write-Host "🚀 Starting Video Calling App with network access..." -ForegroundColor Green

# Stop any existing processes
Write-Host "🛑 Stopping existing processes..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

# Start server with network access
Write-Host "📡 Starting server on 0.0.0.0:3001..." -ForegroundColor Yellow
$serverProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run server" -WindowStyle Normal -PassThru

# Wait for server to start
Start-Sleep -Seconds 3

# Start client with network access
Write-Host "🌐 Starting client on 0.0.0.0:3000..." -ForegroundColor Yellow
Set-Location client
$env:HOST = "0.0.0.0"
$env:PORT = "3000"
$clientProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm start" -WindowStyle Normal -PassThru
Set-Location ..

# Wait for client to start
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "✅ Both server and client are starting..." -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Network Access Information:" -ForegroundColor Cyan
Write-Host "   - Server: http://[YOUR_LOCAL_IP]:3001" -ForegroundColor White
Write-Host "   - Client: http://[YOUR_LOCAL_IP]:3000" -ForegroundColor White
Write-Host ""
Write-Host "📍 To find your local IP address:" -ForegroundColor Cyan
Write-Host "   - Run: ipconfig" -ForegroundColor White
Write-Host "   - Look for 'IPv4 Address' under your network adapter" -ForegroundColor White
Write-Host ""
Write-Host "🎥 Happy video calling!" -ForegroundColor Green
