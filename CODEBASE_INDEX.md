# 🎯 Video Calling App - Codebase Index

> **Quick Navigation Guide for Cursor and Developers**

This index provides a comprehensive map of the codebase to help you navigate efficiently and understand what needs to be changed.

## 📁 **Project Structure Overview**

```
VideoCallingApp/
├── 🎯 CORE APPLICATION FILES
│   ├── 📁 client/                 # React Frontend
│   │   ├── 📁 public/            # Static files
│   │   │   ├── index.html        # Main HTML template
│   │   │   ├── manifest.json     # PWA manifest
│   │   │   └── favicon.ico       # App icon
│   │   ├── 📁 src/               # React source code
│   │   │   ├── App.js            # 🎯 MAIN COMPONENT (947 lines)
│   │   │   ├── App.css           # Component styles
│   │   │   ├── index.js          # React entry point
│   │   │   └── index.css         # Global styles
│   │   └── package.json          # Client dependencies
│   ├── 📁 server/                # Node.js Backend
│   │   └── index.js              # 🎯 MAIN SERVER (203 lines)
│   ├── package.json              # Server dependencies
│   ├── package-lock.json         # Lock file
│   └── env.example               # Environment template
│
├── 🚀 CONVENIENCE SCRIPTS (Not Required for Execution)
│   ├── start-app.bat             # Windows launcher
│   ├── start-app.ps1             # PowerShell launcher
│   ├── stop-app.bat              # Stop app
│   ├── restart-app.bat           # Restart app
│   ├── start-network.bat         # Network access
│   ├── configure-firewall.bat    # Firewall setup
│   ├── install.bat               # Installation
│   └── troubleshoot.bat          # Troubleshooting
│
├── 📚 DOCUMENTATION
│   ├── README.md                 # Main documentation
│   ├── LAUNCHER_README.md        # Script documentation
│   ├── SCRIPTS_README.md         # Scripts guide
│   ├── NETWORK_SETUP.md          # Network setup
│   ├── QUICKSTART.md             # Quick start guide
│   └── SUMMARY.md                # Project summary
│
└── 🧪 TESTING & UTILITIES
    ├── camera-test.html          # Camera testing
    └── test-connection.js        # Network testing
```

---

## 🎯 **CORE FILES - What You Need to Change**

### **1. Frontend - `client/src/App.js` (947 lines)**

**🎯 MAIN COMPONENT - All video calling logic is here**

#### **Key State Variables (Lines 5-25)**
```javascript
// Core state - Lines 5-25
const [socket, setSocket] = useState(null);
const [roomId, setRoomId] = useState('');
const [username, setUsername] = useState('');
const [isInCall, setIsInCall] = useState(false);
const [localStream, setLocalStream] = useState(null);
const [remoteStreams, setRemoteStreams] = useState(new Map());
const [isMuted, setIsMuted] = useState(false);
const [isVideoOff, setIsVideoOff] = useState(false);
const [permissions, setPermissions] = useState({...});
const [roomUsers, setRoomUsers] = useState([]);
const [participants, setParticipants] = useState([]);
```

#### **Key Functions to Modify**

**🔧 Permission Handling (Lines 192-242)**
- `requestPermissions()` - Camera/microphone access
- **Change here for:** Permission logic, error handling

**🔧 WebRTC Connection (Lines 243-322)**
- `handleUserJoined()` - New user joins
- `handleUserLeft()` - User leaves
- `handleRoomUsers()` - Room user list
- **Change here for:** Connection logic, peer management

**🔧 Peer Connection (Lines 323-421)**
- `createPeerConnection()` - WebRTC peer setup
- **Change here for:** ICE servers, connection configuration

**🔧 Signaling (Lines 422-578)**
- `handleOffer()` - Handle WebRTC offers
- `handleAnswer()` - Handle WebRTC answers
- `handleIceCandidate()` - Handle ICE candidates
- **Change here for:** Signaling protocol, connection establishment

**🔧 UI Controls (Lines 615-680)**
- `joinCall()` - Join video call
- `leaveCall()` - Leave video call
- `toggleMute()` - Mute/unmute audio
- `toggleVideo()` - Turn video on/off
- **Change here for:** User interface, controls

#### **Key useEffect Hooks**
- **Lines 30-90:** Participant management
- **Lines 91-191:** Socket connection and event listeners

### **2. Backend - `server/index.js` (203 lines)**

**🎯 MAIN SERVER - WebRTC signaling and room management**

#### **Key Variables (Lines 25-30)**
```javascript
// Room and user storage
const rooms = new Map();
const users = new Map();
```

#### **Key Functions to Modify**

**🔧 Room Management (Lines 32-45)**
- `getRoomUsers()` - Get users in room
- `broadcastRoomUsers()` - Broadcast user list
- **Change here for:** Room logic, user management

**🔧 Socket Events (Lines 47-203)**
- **Lines 47-85:** `join-room` - User joins room
- **Lines 87-95:** `offer` - WebRTC offer handling
- **Lines 97-105:** `answer` - WebRTC answer handling
- **Lines 107-115:** `ice-candidate` - ICE candidate handling
- **Lines 117-125:** `toggle-audio` - Audio toggle
- **Lines 127-135:** `toggle-video` - Video toggle
- **Lines 137-203:** `disconnect` - User disconnection
- **Change here for:** Signaling protocol, room management

---

## 🎨 **STYLING FILES**

### **`client/src/App.css` (274 lines)**
- **Lines 1-50:** Main container styles
- **Lines 51-100:** Video grid and participant styles
- **Lines 101-150:** Control buttons and UI elements
- **Lines 151-200:** Responsive design
- **Lines 201-274:** Animations and effects

### **`client/src/index.css` (226 lines)**
- **Lines 1-50:** Global styles and CSS variables
- **Lines 51-100:** Typography and layout
- **Lines 101-150:** Utility classes
- **Lines 151-226:** Responsive breakpoints

---

## ⚙️ **CONFIGURATION FILES**

### **`package.json` (Root)**
```json
{
  "scripts": {
    "dev": "concurrently \"npm run server\" \"npm run client\"",  // 🎯 Main dev command
    "server": "nodemon server/index.js",
    "client": "cd client && npm start",
    "build": "cd client && npm run build",
    "start": "node server/index.js"
  }
}
```

### **`client/package.json`**
- React dependencies and scripts
- Socket.IO client for real-time communication

### **`env.example`**
```bash
# Server Configuration
PORT=3001
NODE_ENV=development

# Client Configuration
REACT_APP_SERVER_URL=http://localhost:3001
REACT_APP_PRODUCTION_URL=https://your-production-domain.com

# WebRTC Configuration
REACT_APP_ICE_SERVERS=stun:stun.l.google.com:19302,stun:stun1.l.google.com:19302
```

---

## 🚀 **QUICK DEVELOPMENT GUIDE**

### **To Add New Features:**

1. **Frontend Changes:**
   - **UI Components:** Modify `client/src/App.js` (Lines 680-947)
   - **State Management:** Add to state variables (Lines 5-25)
   - **Event Handlers:** Add new functions (Lines 615-680)
   - **Styling:** Update `client/src/App.css`

2. **Backend Changes:**
   - **New Events:** Add to `server/index.js` (Lines 47-203)
   - **Room Logic:** Modify helper functions (Lines 32-45)
   - **Data Storage:** Update `rooms` and `users` Maps

3. **Configuration:**
   - **Environment:** Update `env.example`
   - **Dependencies:** Add to `package.json`

### **Common Development Tasks:**

#### **Add New UI Control**
1. Add state variable in `App.js` (Lines 5-25)
2. Add handler function (Lines 615-680)
3. Add UI element (Lines 680-947)
4. Add styles in `App.css`

#### **Add New Socket Event**
1. Add event listener in `App.js` (Lines 91-191)
2. Add handler in `server/index.js` (Lines 47-203)
3. Update state management if needed

#### **Modify WebRTC Configuration**
1. Update ICE servers in `App.js` (Lines 26-35)
2. Modify `createPeerConnection()` (Lines 323-421)
3. Update signaling handlers (Lines 422-578)

---

## 🔍 **TROUBLESHOOTING LOCATIONS**

### **Connection Issues:**
- **Frontend:** `App.js` Lines 91-191 (Socket connection)
- **Backend:** `server/index.js` Lines 47-85 (Room joining)

### **Video/Audio Issues:**
- **Permissions:** `App.js` Lines 192-242
- **Streams:** `App.js` Lines 243-322
- **WebRTC:** `App.js` Lines 323-421

### **UI Issues:**
- **Styling:** `client/src/App.css` Lines 1-274
- **Layout:** `client/src/index.css` Lines 1-226
- **Components:** `App.js` Lines 680-947

---

## 📊 **PERFORMANCE CONSIDERATIONS**

### **Frontend Optimization:**
- **Large Component:** `App.js` (947 lines) - Consider splitting
- **State Management:** Multiple useState hooks - Consider useReducer
- **Re-renders:** Check useEffect dependencies (Lines 30-90)

### **Backend Optimization:**
- **Memory Usage:** `rooms` and `users` Maps (Lines 25-30)
- **Socket Events:** Event handling (Lines 47-203)
- **Room Cleanup:** Disconnection handling (Lines 137-203)

---

## 🎯 **KEY DEVELOPMENT PATTERNS**

### **State Management Pattern:**
```javascript
// 1. Add state variable
const [newFeature, setNewFeature] = useState(initialValue);

// 2. Add useEffect for side effects
useEffect(() => {
  // Side effect logic
}, [dependencies]);

// 3. Add handler function
const handleNewFeature = () => {
  // Handler logic
};

// 4. Add UI element
<button onClick={handleNewFeature}>New Feature</button>
```

### **Socket Event Pattern:**
```javascript
// Frontend: Add event listener
useEffect(() => {
  if (socket) {
    socket.on('new-event', handleNewEvent);
    return () => socket.off('new-event', handleNewEvent);
  }
}, [socket]);

// Backend: Add event handler
socket.on('new-event', (data) => {
  // Handle event
  socket.to(roomId).emit('new-event', data);
});
```

---

## 🎨 **STYLING PATTERNS**

### **Component Styling:**
```css
/* App.css - Component-specific styles */
.component-name {
  /* Base styles */
}

.component-name:hover {
  /* Hover effects */
}

/* Responsive design */
@media (max-width: 768px) {
  .component-name {
    /* Mobile styles */
  }
}
```

### **Global Styles:**
```css
/* index.css - Global styles */
:root {
  /* CSS variables */
}

/* Utility classes */
.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}
```

---

## 📝 **NOTES FOR CURSOR**

1. **Main Entry Points:**
   - Frontend: `client/src/App.js` (947 lines)
   - Backend: `server/index.js` (203 lines)

2. **Key Functions to Focus On:**
   - WebRTC: Lines 323-421 in `App.js`
   - Signaling: Lines 422-578 in `App.js`
   - UI: Lines 680-947 in `App.js`

3. **State Management:**
   - All state in `App.js` Lines 5-25
   - useEffect hooks Lines 30-90

4. **Styling:**
   - Component styles: `App.css`
   - Global styles: `index.css`

5. **Configuration:**
   - Environment: `env.example`
   - Dependencies: `package.json` files

This index should help you navigate the codebase efficiently and understand what needs to be changed for any modifications!
