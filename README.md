# Video Calling App

A real-time video calling application built with React, Node.js, Socket.IO, and WebRTC.

## Features

- ✅ Real-time video and audio communication
- ✅ Multiple participants in a single room
- ✅ Camera and microphone permissions handling
- ✅ Mute/unmute audio and video controls
- ✅ Responsive design for mobile and desktop
- ✅ Environment-aware configuration (local/production)
- ✅ Modern UI with beautiful gradients and animations
- ✅ Automatic room management
- ✅ WebRTC peer-to-peer connections
- ✅ **Network access support (0.0.0.0)**

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Modern web browser with WebRTC support

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd VideoCallingApp
   ```

2. **Install dependencies**
   ```bash
   # Install server dependencies
   npm install
   
   # Install client dependencies
   cd client
   npm install
   cd ..
   ```

3. **Environment setup**
   ```bash
   # Copy environment example
   cp env.example .env
   
   # Edit .env file with your configuration
   # For local development, the defaults should work
   ```

## Running the Application

### Development Mode

1. **Start both server and client (recommended)**
   ```bash
   npm run dev
   ```
   This will start:
   - Server on http://localhost:3001
   - Client on http://localhost:3000

2. **Or start them separately**
   ```bash
   # Terminal 1 - Start server
   npm run server
   
   # Terminal 2 - Start client
   npm run client
   ```

### Network Access (for testing on other devices)

To access the application from other devices on the same network:

#### **Option 1: Automated Network Access (Recommended)**

**Windows:**
```bash
start-network.bat
```

**Mac/Linux:**
```bash
chmod +x start-network.sh
./start-network.sh
```

#### **Option 2: Manual Network Access**

**Windows:**
```bash
# Terminal 1 - Start server with network access
npm run server

# Terminal 2 - Start client with network access
cd client
set HOST=0.0.0.0
set PORT=3000
npm start
```

**Mac/Linux:**
```bash
# Terminal 1 - Start server with network access
npm run server

# Terminal 2 - Start client with network access
cd client
HOST=0.0.0.0 PORT=3000 npm start
```

#### **Option 3: Using npm scripts**

```bash
# Start both server and client with network access
npm run dev:network
```

4. **Find your local IP address:**
   - **Windows:** `ipconfig` (look for "IPv4 Address")
   - **Mac/Linux:** `ifconfig` or `ip addr` (look for "inet" address)

5. **Access from other devices:**
   - Server: `http://[YOUR_LOCAL_IP]:3001`
   - Client: `http://[YOUR_LOCAL_IP]:3000`

**Example:** If your local IP is `192.168.1.100`, you would access:
- `http://192.168.1.100:3000` (client)
- `http://192.168.1.100:3001` (server)

### Production Mode

1. **Build the client**
   ```bash
   npm run build
   ```

2. **Start the server**
   ```bash
   npm start
   ```

## Usage

1. **Open the application**
   - Development: http://localhost:3000
   - Network Access: http://[YOUR_LOCAL_IP]:3000
   - Production: Your deployed URL

2. **Join a call**
   - Enter a room ID (any string, e.g., "meeting-123")
   - Enter your name
   - Click "Join Call"

3. **Grant permissions**
   - Allow camera and microphone access when prompted
   - Location permission is optional

4. **Video call features**
   - Mute/unmute audio (🎤 button)
   - Turn video on/off (📷 button)
   - Leave call (📞 button)

## Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3001
NODE_ENV=development
HOST=0.0.0.0

# Client Configuration
REACT_APP_SERVER_URL=http://localhost:3001
REACT_APP_PRODUCTION_URL=https://your-production-domain.com

# WebRTC Configuration
REACT_APP_ICE_SERVERS=stun:stun.l.google.com:19302,stun:stun1.l.google.com:19302
```

## Project Structure

```
VideoCallingApp/
├── server/                 # Backend server
│   └── index.js           # Express + Socket.IO server
├── client/                # React frontend
│   ├── public/            # Static files
│   ├── src/               # React components
│   │   ├── App.js         # Main app component
│   │   ├── App.css        # App-specific styles
│   │   ├── index.js       # React entry point
│   │   └── index.css      # Global styles
│   └── package.json       # Client dependencies
├── package.json           # Server dependencies
├── env.example            # Environment variables example
└── README.md             # This file
```

## Technical Details

### WebRTC Implementation
- Uses RTCPeerConnection for peer-to-peer communication
- STUN servers for NAT traversal
- Automatic ICE candidate exchange
- Media stream handling for video/audio

### Socket.IO Signaling
- Real-time signaling for WebRTC
- Room management
- User join/leave notifications
- Audio/video toggle synchronization

### Permission Handling
- Camera and microphone access via `getUserMedia()`
- Optional location access via `geolocation`
- Graceful fallback for denied permissions
- User-friendly error messages

### Security Features
- Helmet.js for security headers
- CORS configuration
- Environment-based URL validation

### Network Access
- **Server:** Runs on `0.0.0.0:3001` for network access
- **Client:** Runs on `0.0.0.0:3000` for network access
- **Automatic IP detection:** Uses `window.location.hostname` for server connection
- **Cross-platform support:** Works on Windows, Mac, and Linux

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## Troubleshooting

### Common Issues

1. **Camera/Microphone not working**
   - Check browser permissions
   - Ensure HTTPS in production
   - Try refreshing the page

2. **Connection issues**
   - Check firewall settings
   - Verify STUN server availability
   - Check network connectivity

3. **Video not displaying**
   - Ensure camera is not in use by another application
   - Check browser console for errors
   - Try different browser

4. **Network access not working**
   - Check if ports 3000 and 3001 are open in firewall
   - Ensure both devices are on the same network
   - Try using the automated network scripts

### Development Tips

- Use browser developer tools to monitor WebRTC connections
- Check Socket.IO connection status in browser console
- Monitor network tab for signaling messages

## Deployment

### Heroku
1. Create a Heroku app
2. Set environment variables
3. Deploy using Git

### Vercel/Netlify
1. Build the client: `npm run build`
2. Deploy the `client/build` folder
3. Deploy server separately

### Docker
```dockerfile
# Example Dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check the troubleshooting section
2. Search existing issues
3. Create a new issue with detailed information
