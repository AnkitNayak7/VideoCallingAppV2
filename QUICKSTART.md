# Quick Start Guide

Get your video calling app running in 5 minutes!

## Prerequisites

- Node.js v14 or higher
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Quick Setup

### Option 1: Automated Setup (Recommended)

**Windows:**
```bash
install.bat
```

**Mac/Linux:**
```bash
chmod +x install.sh
./install.sh
```

### Option 2: Manual Setup

1. **Install dependencies**
   ```bash
   npm install
   cd client && npm install && cd ..
   ```

2. **Create environment file**
   ```bash
   cp env.example .env
   ```

3. **Start the application**
   ```bash
   npm run dev
   ```

## Testing the App

1. **Open the application**
   - Navigate to: http://localhost:3000

2. **Join a test call**
   - Room ID: `test-room-123`
   - Your Name: `Test User`

3. **Grant permissions**
   - Click "Allow" when prompted for camera and microphone access

4. **Test with multiple users**
   - Open the same URL in another browser tab/window
   - Use the same room ID but different name
   - You should see both video streams

## Network Access (Testing on Multiple Devices)

To test the app on different devices (phones, tablets, other computers):

1. **Start with network access:**
   ```bash
   # Windows
   start-network.bat
   
   # Mac/Linux
   chmod +x start-network.sh
   ./start-network.sh
   ```

2. **Find your local IP address:**
   - **Windows:** Run `ipconfig` and look for "IPv4 Address"
   - **Mac/Linux:** Run `ifconfig` or `ip addr` and look for "inet" address

3. **Access from other devices:**
   - Open browser on other device
   - Navigate to: `http://[YOUR_LOCAL_IP]:3000`
   - Example: `http://192.168.1.100:3000`

4. **Test video calling:**
   - Join the same room ID from different devices
   - Grant camera/microphone permissions
   - You should see video streams from all devices

## Features to Test

- ✅ **Video/Audio**: Both should work automatically
- ✅ **Mute/Unmute**: Click the 🎤 button
- ✅ **Video Toggle**: Click the 📷 button
- ✅ **Leave Call**: Click the 📞 button
- ✅ **Multiple Users**: Join with different browsers/tabs

## Troubleshooting

### Common Issues

**Camera/Microphone not working:**
- Check browser permissions (click the camera icon in address bar)
- Ensure you're using HTTPS in production
- Try refreshing the page

**Connection issues:**
- Check if both server (3001) and client (3000) are running
- Look for errors in browser console (F12)
- Ensure firewall isn't blocking the ports

**Video not displaying:**
- Check if camera is in use by another application
- Try a different browser
- Check browser console for errors

### Getting Help

1. Check the browser console (F12) for error messages
2. Verify both server and client are running
3. Check the full README.md for detailed troubleshooting
4. Ensure all dependencies are installed correctly

## Next Steps

- Customize the UI in `client/src/App.css`
- Add more features in `client/src/App.js`
- Configure production settings in `.env`
- Deploy to your preferred hosting platform

Happy video calling! 🎥
