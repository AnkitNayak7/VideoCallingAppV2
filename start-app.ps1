# Video Calling App Launcher Script
# This script ensures the app starts consistently on the correct ports

Write-Host "Starting Video Calling App..." -ForegroundColor Green

# Function to check if a port is in use
function Test-Port {
    param([int]$Port)
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $Port -InformationLevel Quiet -WarningAction SilentlyContinue
        return $connection.TcpTestSucceeded
    }
    catch {
        return $false
    }
}

# Function to kill processes using specific ports
function Stop-ProcessOnPort {
    param([int]$Port)
    try {
        $processes = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
        foreach ($processId in $processes) {
            try {
                Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
                Write-Host "Killed process $processId using port $Port" -ForegroundColor Yellow
            }
            catch {
                Write-Host "Could not kill process $processId on port $Port" -ForegroundColor Yellow
            }
        }
    }
    catch {
        Write-Host "No processes found on port $Port" -ForegroundColor Cyan
    }
}

# Function to kill all Node.js processes
function Stop-AllNodeProcesses {
    try {
        $nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
        if ($nodeProcesses) {
            Write-Host "Stopping all Node.js processes..." -ForegroundColor Yellow
            Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
            Start-Sleep -Seconds 2
            Write-Host "All Node.js processes stopped" -ForegroundColor Green
        }
        else {
            Write-Host "No Node.js processes found" -ForegroundColor Cyan
        }
    }
    catch {
        Write-Host "No Node.js processes to stop" -ForegroundColor Cyan
    }
}

# Check and clear ports 3000 and 3001
Write-Host "Checking port availability..." -ForegroundColor Blue

if (Test-Port -Port 3000) {
    Write-Host "Port 3000 is in use. Stopping processes..." -ForegroundColor Yellow
    Stop-ProcessOnPort -Port 3000
}

if (Test-Port -Port 3001) {
    Write-Host "Port 3001 is in use. Stopping processes..." -ForegroundColor Yellow
    Stop-ProcessOnPort -Port 3001
}

# Stop all Node.js processes to ensure clean start
Stop-AllNodeProcesses

# Wait a moment for processes to fully stop
Start-Sleep -Seconds 3

# Verify ports are now free
Write-Host "Verifying ports are available..." -ForegroundColor Blue
$port3000Free = -not (Test-Port -Port 3000)
$port3001Free = -not (Test-Port -Port 3001)

if ($port3000Free -and $port3001Free) {
    Write-Host "Ports 3000 and 3001 are available" -ForegroundColor Green
}
else {
    Write-Host "Ports still in use. Trying to force kill..." -ForegroundColor Red
    Stop-AllNodeProcesses
    Start-Sleep -Seconds 2
}

# Check if we're in the correct directory
if (-not (Test-Path "package.json")) {
    Write-Host "Error: package.json not found. Please run this script from the VideoCallingApp root directory." -ForegroundColor Red
    exit 1
}

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Blue
    npm install
}

if (-not (Test-Path "client/node_modules")) {
    Write-Host "Installing client dependencies..." -ForegroundColor Blue
    Set-Location client
    npm install
    Set-Location ..
}

# Start the application
Write-Host "Launching Video Calling App..." -ForegroundColor Green
Write-Host "Client will be available at: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Server will be available at: http://localhost:3001" -ForegroundColor Cyan
Write-Host "Starting both server and client..." -ForegroundColor Yellow

try {
    # Start the app using the dev script
    npm run dev
}
catch {
    Write-Host "Error starting the app: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Try running npm install first to ensure all dependencies are installed." -ForegroundColor Yellow
    exit 1
}
