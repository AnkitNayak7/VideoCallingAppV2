# Video Calling App Launcher Scripts

These scripts provide an easy and consistent way to start and stop the Video Calling App without manual intervention.

## Quick Start

### To Start the App:
```bash
# Option 1: Double-click the batch file
start-app.bat

# Option 2: Run PowerShell script directly
powershell -ExecutionPolicy Bypass -File start-app.ps1
```

### To Stop the App:
```bash
# Option 1: Double-click the batch file
stop-app.bat

# Option 2: Run PowerShell script directly
powershell -ExecutionPolicy Bypass -File stop-app.ps1
```

## What the Start Script Does

The `start-app.ps1` script automatically:

1. **🔍 Checks Port Availability**
   - Verifies if ports 3000 (client) and 3001 (server) are free
   - Detects any processes using these ports

2. **🛑 Cleans Up Existing Processes**
   - Kills any processes using ports 3000 or 3001
   - Stops all Node.js processes to ensure a clean start
   - Waits for processes to fully terminate

3. **📦 Verifies Dependencies**
   - Checks if `node_modules` exists in root and client directories
   - Automatically installs missing dependencies if needed

4. **🚀 Launches the App**
   - Starts both server and client using `npm run dev`
   - Provides clear status messages throughout the process

## What the Stop Script Does

The `stop-app.ps1` script automatically:

1. **🔍 Finds Running Processes**
   - Identifies processes using ports 3000 and 3001
   - Finds all Node.js processes

2. **🛑 Stops All Processes**
   - Gracefully terminates processes on app ports
   - Stops all Node.js processes
   - Provides feedback on what was stopped

## Features

### ✅ Automatic Port Management
- No more "port already in use" errors
- Automatically finds and kills conflicting processes
- Ensures consistent port usage (3000 for client, 3001 for server)

### ✅ Dependency Management
- Automatically installs missing dependencies
- Checks both root and client `node_modules`
- No manual `npm install` needed

### ✅ Error Handling
- Clear error messages with colored output
- Graceful handling of missing PowerShell
- Proper exit codes for automation

### ✅ User-Friendly
- Colored output for easy reading
- Progress indicators and status messages
- Batch files for easy double-click execution

## Troubleshooting

### PowerShell Execution Policy Error
If you get an execution policy error, run:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Port Still in Use
If ports are still showing as in use after running the stop script:
1. Run `stop-app.bat` again
2. Check Task Manager for any remaining Node.js processes
3. Restart your computer if needed

### Dependencies Not Installing
If dependencies fail to install:
1. Check your internet connection
2. Try running `npm install` manually in the root directory
3. Try running `npm install` manually in the client directory

## Manual Commands (if scripts fail)

If the scripts don't work, you can run these commands manually:

### Start App Manually:
```bash
# Kill existing processes
taskkill /f /im node.exe

# Install dependencies (if needed)
npm install
cd client && npm install && cd ..

# Start the app
npm run dev
```

### Stop App Manually:
```bash
# Kill all Node.js processes
taskkill /f /im node.exe
```

## File Structure

```
VideoCallingApp/
├── start-app.ps1      # Main PowerShell start script
├── start-app.bat      # Batch file wrapper for start script
├── stop-app.ps1       # Main PowerShell stop script
├── stop-app.bat       # Batch file wrapper for stop script
└── LAUNCHER_README.md # This file
```

## Expected URLs

After running `start-app.bat`, the app will be available at:
- **Client (Frontend)**: http://localhost:3000
- **Server (Backend)**: http://localhost:3001
- **Health Check**: http://localhost:3001/api/health

## Notes

- The scripts are designed for Windows with PowerShell
- They automatically handle port conflicts and process cleanup
- No manual intervention required for normal operation
- Scripts provide detailed feedback on what they're doing
