#!/bin/bash

echo "🚀 Starting Video Calling App with network access..."

# Stop any existing processes
echo "🛑 Stopping existing processes..."
pkill -f "node.*server" 2>/dev/null
pkill -f "react-scripts" 2>/dev/null
sleep 2

# Start server with network access
echo "📡 Starting server on 0.0.0.0:3001..."
gnome-terminal --title="Server" -- bash -c "npm run server; exec bash" &
# Alternative for different terminals:
# xterm -title "Server" -e "npm run server; bash" &
# konsole --title "Server" -e bash -c "npm run server; exec bash" &

# Wait for server to start
sleep 3

# Start client with network access
echo "🌐 Starting client on 0.0.0.0:3000..."
cd client
HOST=0.0.0.0 PORT=3000 gnome-terminal --title="Client" -- bash -c "npm start; exec bash" &
# Alternative for different terminals:
# HOST=0.0.0.0 PORT=3000 xterm -title "Client" -e "npm start; bash" &
# HOST=0.0.0.0 PORT=3000 konsole --title "Client" -e bash -c "npm start; exec bash" &
cd ..

# Wait for client to start
sleep 5

echo ""
echo "✅ Both server and client are starting..."
echo ""
echo "🌐 Network Access Information:"
echo "   - Server: http://[YOUR_LOCAL_IP]:3001"
echo "   - Client: http://[YOUR_LOCAL_IP]:3000"
echo ""
echo "📍 To find your local IP address:"
echo "   - Mac/Linux: ifconfig or ip addr"
echo "   - Windows: ipconfig"
echo ""
echo "🎥 Happy video calling!"
