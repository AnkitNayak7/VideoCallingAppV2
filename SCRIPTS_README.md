# Scripts Documentation

This document explains the various scripts available in the Video Calling App project.

## 🚀 Quick Start Scripts

### `start-network.bat`
- **Purpose**: Starts the app with network access for other devices
- **What it does**:
  - Starts server on port 3001
  - Starts client on port 3000 with network access
  - Displays your local IP address
  - Shows access URLs for other devices
- **Usage**: Double-click or run `start-network.bat`

### `restart-app.bat`
- **Purpose**: Restarts the entire application
- **What it does**:
  - Stops all existing Node.js processes
  - Starts server on port 3001
  - Starts client on port 3000 with network access
- **Usage**: Double-click or run `restart-app.bat`

### `quick-restart.bat`
- **Purpose**: Quick restart with minimal waiting time
- **What it does**:
  - Stops existing processes
  - Starts server on port 3001
  - Starts client on port 3000
- **Usage**: Double-click or run `quick-restart.bat`

## 🔧 Configuration Scripts

### `configure-firewall.bat`
- **Purpose**: Configures Windows Firewall for network access
- **What it does**:
  - Adds firewall rules for ports 3000 and 3001
  - Allows incoming connections from other devices
- **Usage**: Run as Administrator

### `set-client-port.bat`
- **Purpose**: Sets the client port to 3000
- **What it does**:
  - Creates/updates .env file with PORT=3000
  - Ensures client starts on port 3000
- **Usage**: Double-click or run `set-client-port.bat`

## 🧪 Testing Scripts

### `test-connection.js`
- **Purpose**: Tests network connectivity
- **What it does**:
  - Tests server connection (port 3001)
  - Tests client connection (port 3000)
  - Tests HTTP response from the app
- **Usage**: `node test-connection.js`

### `troubleshoot.bat`
- **Purpose**: Diagnoses common issues
- **What it does**:
  - Checks if ports 3000/3001 are in use
  - Tests network connectivity
  - Provides troubleshooting steps
- **Usage**: Double-click or run `troubleshoot.bat`

## 📋 Script Details

### Port Configuration
- **Client**: Port 3000
- **Server**: Port 3001
- **Network Access**: 0.0.0.0 (all interfaces)

### Environment Variables
```bash
# Client
HOST=0.0.0.0
PORT=3000

# Server
PORT=3001
NODE_ENV=development
```

### Access URLs
- **Local Access**: `http://localhost:3000`
- **Network Access**: `http://192.168.29.139:3000`

## 🔍 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Check if ports are in use
   netstat -ano | findstr ":3000\|:3001"
   
   # Kill process using a port
   taskkill /PID <PID> /F
   ```

2. **Firewall blocking connections**
   ```bash
   # Run as Administrator
   configure-firewall.bat
   ```

3. **Network access not working**
   ```bash
   # Test connectivity
   node test-connection.js
   ```

### Manual Commands

If scripts don't work, you can run these manually:

**Start Server:**
```bash
npm run server
```

**Start Client with Network Access:**
```bash
cd client
set HOST=0.0.0.0
set PORT=3000
npm start
```

**Configure Firewall (as Administrator):**
```bash
netsh advfirewall firewall add rule name="Video Calling App Client" dir=in action=allow protocol=TCP localport=3000
netsh advfirewall firewall add rule name="Video Calling App Server" dir=in action=allow protocol=TCP localport=3001
```

## 🎯 Success Indicators

✅ Scripts run without errors
✅ You can access http://localhost:3000
✅ You can access http://192.168.29.139:3000 from other devices
✅ Video and audio work on both devices
✅ Participants can join the same room

## 🆘 Getting Help

If scripts aren't working:
1. Check the troubleshooting section above
2. Run `troubleshoot.bat` for diagnostics
3. Verify firewall settings
4. Ensure both devices are on the same network
5. Check if ports 3000/3001 are available

