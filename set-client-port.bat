@echo off
echo 🔧 Setting React client port to 3000...

echo 📝 Creating .env file in client directory...
cd client
echo PORT=3000 > .env
cd ..

echo ✅ Client port set to 3000
echo 📋 The client will now start on port 3000
echo.
echo 🎥 Happy video calling!
pause
