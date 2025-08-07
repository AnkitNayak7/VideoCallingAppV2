# Network Setup Guide

This guide helps you set up the Video Calling App for network access so other devices can join your calls.

## 🌐 Quick Setup (Windows)

### 1. Configure Firewall
Run the firewall configuration script:
```bash
configure-firewall.bat
```

This will:
- Add firewall rules for ports 3000 (client) and 3001 (server)
- Allow incoming connections from other devices

### 2. Start the App with Network Access
```bash
start-network.bat
```

This will:
- Start the server on port 3001
- Start the client on port 3000
- Display your local IP address
- Show access URLs for other devices

## 🔧 Manual Setup

### Windows Firewall Configuration
```bash
# Add firewall rules manually
netsh advfirewall firewall add rule name="Video Calling App Client" dir=in action=allow protocol=TCP localport=3000
netsh advfirewall firewall add rule name="Video Calling App Server" dir=in action=allow protocol=TCP localport=3001
```

### Start Services with Network Access

**Terminal 1 - Server:**
```bash
npm run server
```

**Terminal 2 - Client:**
```bash
cd client
set HOST=0.0.0.0
set PORT=3000
npm start
```

## 📱 Access from Other Devices

### Find Your Local IP Address
```bash
# Windows
ipconfig

# Look for "IPv4 Address" under your network adapter
# Example: 192.168.1.100
```

### Access URLs
- **From your computer**: http://localhost:3000
- **From other devices**: http://192.168.29.139:3000

## 🧪 Testing Network Access

### 1. Test Connectivity
```bash
test-connection.js
```

This will test:
- Server connectivity (port 3001)
- Client connectivity (port 3000)
- HTTP response from the app

### 2. Manual Testing
1. Open http://192.168.29.139:3000 on another device
2. Join a room with a unique name
3. Test video/audio functionality

## 🔍 Troubleshooting

### Common Issues

1. **Can't access from other devices**
   - Check Windows Firewall settings
   - Ensure both devices are on the same network
   - Verify ports 3000 and 3001 are not blocked

2. **Port already in use**
   - Check if another service is using the ports
   - Kill processes using ports 3000/3001
   - Restart the application

3. **Connection refused**
   - Make sure both server and client are running
   - Check firewall rules
   - Verify IP address is correct

### Port Check Commands
```bash
# Check if ports are in use
netstat -ano | findstr ":3000\|:3001"

# Kill process using a port (replace PID)
taskkill /PID <PID> /F
```

## 📋 Quick Reference

### Default Ports
- **Client**: 3000
- **Server**: 3001

### Access URLs
- **Local**: http://localhost:3000
- **Network**: http://192.168.29.139:3000

### Firewall Rules
- **Client**: TCP port 3000
- **Server**: TCP port 3001

## 🎯 Success Indicators

✅ You can access http://localhost:3000 from your computer
✅ You can access http://192.168.29.139:3000 from other devices
✅ Video and audio work on both devices
✅ Participants can join the same room

## 🆘 Getting Help

If you're still having issues:
1. Check the troubleshooting section above
2. Run `test-connection.js` to diagnose issues
3. Verify firewall settings
4. Ensure both devices are on the same network
