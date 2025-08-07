#!/bin/bash

echo "🚀 Starting Video Calling App with network access..."

echo "📡 Starting server with network access..."
gnome-terminal --title="Server" -- bash -c "npm run server; exec bash" &
# Alternative for different terminals:
# xterm -title "Server" -e "npm run server; bash" &
# konsole --title "Server" -e bash -c "npm run server; exec bash" &

echo "🌐 Starting client with network access..."
cd client
HOST=0.0.0.0 gnome-terminal --title="Client" -- bash -c "npm start; exec bash" &
# Alternative for different terminals:
# HOST=0.0.0.0 xterm -title "Client" -e "npm start; bash" &
# HOST=0.0.0.0 konsole --title "Client" -e bash -c "npm start; exec bash" &
cd ..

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
