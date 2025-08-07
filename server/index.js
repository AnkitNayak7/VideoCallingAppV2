const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Configure Socket.IO for Vercel
const io = socketIo(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? [process.env.REACT_APP_PRODUCTION_URL, process.env.VERCEL_URL]
      : true, // Allow all origins in development
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-eval'"],
      connectSrc: ["'self'", "wss:", "ws:", "https:", "http:"],
      mediaSrc: ["'self'", "blob:"],
      imgSrc: ["'self'", "data:", "blob:"],
    },
  },
}));
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? [process.env.REACT_APP_PRODUCTION_URL, process.env.VERCEL_URL]
    : true, // Allow all origins in development
  credentials: true
}));
app.use(express.json());

// Serve static files from React build
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
}

// Store active rooms and users
const rooms = new Map();
const users = new Map();

// Helper function to get all users in a room
const getRoomUsers = (roomId) => {
  if (!rooms.has(roomId)) return [];
  
  return Array.from(rooms.get(roomId))
    .map(id => users.get(id))
    .filter(Boolean);
};

// Helper function to broadcast room users to all clients in a room
const broadcastRoomUsers = (roomId) => {
  const roomUsers = getRoomUsers(roomId);
  io.to(roomId).emit('room-users', roomUsers);
  console.log(`Broadcasting room users for room ${roomId}:`, roomUsers.length, 'users');
};

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join a room
  socket.on('join-room', (roomId, userId, username) => {
    console.log(`User ${username} (${socket.id}) joining room ${roomId}`);
    
    socket.join(roomId);
    
    // Initialize room if it doesn't exist
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Set());
    }
    
    // Add user to room
    rooms.get(roomId).add(socket.id);
    users.set(socket.id, { roomId, userId, username, socketId: socket.id });
    
    // Get current users in room (excluding the new user)
    const currentUsers = getRoomUsers(roomId).filter(user => user.socketId !== socket.id);
    
    // Notify others in the room about the new user
    socket.to(roomId).emit('user-joined', { 
      userId, 
      username, 
      socketId: socket.id 
    });
    
    // Send current users in room to the new user
    socket.emit('room-users', currentUsers);
    
    // Broadcast updated room users to all clients in the room
    broadcastRoomUsers(roomId);
    
    console.log(`User ${username} joined room ${roomId}`);
    console.log('Current room users:', currentUsers.length + 1, 'total');
  });

  // Handle WebRTC signaling
  socket.on('offer', (data) => {
    console.log(`Offer from ${socket.id} to ${data.target}`);
    socket.to(data.target).emit('offer', {
      offer: data.offer,
      from: socket.id
    });
  });

  socket.on('answer', (data) => {
    console.log(`Answer from ${socket.id} to ${data.target}`);
    socket.to(data.target).emit('answer', {
      answer: data.answer,
      from: socket.id
    });
  });

  socket.on('ice-candidate', (data) => {
    socket.to(data.target).emit('ice-candidate', {
      candidate: data.candidate,
      from: socket.id
    });
  });

  // Handle user disconnection
  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      const { roomId, username } = user;
      console.log(`User ${username} (${socket.id}) disconnected from room ${roomId}`);
      
      // Remove user from room
      if (rooms.has(roomId)) {
        rooms.get(roomId).delete(socket.id);
        
        // If room is empty, delete it
        if (rooms.get(roomId).size === 0) {
          rooms.delete(roomId);
          console.log(`Room ${roomId} deleted (empty)`);
        } else {
          // Notify others that user left
          socket.to(roomId).emit('user-left', { 
            socketId: socket.id,
            username: username
          });
          
          // Broadcast updated room users to remaining clients
          broadcastRoomUsers(roomId);
        }
      }
      
      users.delete(socket.id);
      console.log(`User ${username} removed from users map`);
    } else {
      console.log(`Unknown user ${socket.id} disconnected`);
    }
  });

  // Handle mute/unmute
  socket.on('toggle-audio', (isMuted) => {
    const user = users.get(socket.id);
    if (user) {
      console.log(`User ${user.username} ${isMuted ? 'muted' : 'unmuted'} audio`);
      socket.to(user.roomId).emit('user-audio-toggled', {
        socketId: socket.id,
        username: user.username,
        isMuted
      });
    }
  });

  socket.on('toggle-video', (isVideoOff) => {
    const user = users.get(socket.id);
    if (user) {
      console.log(`User ${user.username} ${isVideoOff ? 'turned off' : 'turned on'} video`);
      socket.to(user.roomId).emit('user-video-toggled', {
        socketId: socket.id,
        username: user.username,
        isVideoOff
      });
    }
  });
});

// API routes
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0'
  });
});

app.get('/api/rooms/:roomId', (req, res) => {
  const { roomId } = req.params;
  const roomUsers = getRoomUsers(roomId);
  
  res.json({ 
    roomId, 
    users: roomUsers, 
    userCount: roomUsers.length 
  });
});

// Serve React app for all other routes (production only)
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build/index.html'));
  });
}

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

// Only start the server if not in Vercel environment
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  server.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    if (process.env.NODE_ENV === 'development') {
      console.log(`Access from other devices: http://[YOUR_LOCAL_IP]:${PORT}`);
    }
  });
}

module.exports = app;
