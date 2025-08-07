# Video Calling App Stop Script
# This script stops all Node.js processes related to the app

Write-Host "🛑 Stopping Video Calling App..." -ForegroundColor Red

# Function to kill processes using specific ports
function Stop-ProcessOnPort {
    param([int]$Port)
    try {
        $processes = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
        foreach ($processId in $processes) {
            try {
                $processName = (Get-Process -Id $processId -ErrorAction SilentlyContinue).ProcessName
                Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
                Write-Host "✅ Stopped $processName (PID: $processId) on port $Port" -ForegroundColor Green
            }
            catch {
                Write-Host "⚠️  Could not stop process $processId on port $Port" -ForegroundColor Yellow
            }
        }
    }
    catch {
        Write-Host "ℹ️  No processes found on port $Port" -ForegroundColor Cyan
    }
}

# Stop processes on app ports
Write-Host "🔍 Stopping processes on ports 3000 and 3001..." -ForegroundColor Blue
Stop-ProcessOnPort -Port 3000
Stop-ProcessOnPort -Port 3001

# Stop all Node.js processes
try {
    $nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
    if ($nodeProcesses) {
        Write-Host "🔄 Stopping all Node.js processes..." -ForegroundColor Yellow
        Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 2
        Write-Host "✅ All Node.js processes stopped" -ForegroundColor Green
    }
    else {
        Write-Host "ℹ️  No Node.js processes found" -ForegroundColor Cyan
    }
}
catch {
    Write-Host "ℹ️  No Node.js processes to stop" -ForegroundColor Cyan
}

Write-Host "✅ Video Calling App stopped successfully!" -ForegroundColor Green
