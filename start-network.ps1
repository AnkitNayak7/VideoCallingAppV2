# PowerShell script to start Video Calling App with network access

Write-Host "🚀 Starting Video Calling App with network access..." -ForegroundColor Green

Write-Host "📡 Starting server with network access..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run server" -WindowStyle Normal

Write-Host "🌐 Starting client with network access..." -ForegroundColor Yellow
Set-Location client
$env:HOST = "0.0.0.0"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm start" -WindowStyle Normal
Set-Location ..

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
