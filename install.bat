@echo off
echo 🚀 Setting up Video Calling App...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v14 or higher.
    pause
    exit /b 1
)

echo ✅ Node.js version: 
node --version

REM Install server dependencies
echo 📦 Installing server dependencies...
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install server dependencies
    pause
    exit /b 1
)

REM Install client dependencies
echo 📦 Installing client dependencies...
cd client
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install client dependencies
    pause
    exit /b 1
)
cd ..

REM Create .env file if it doesn't exist
if not exist .env (
    echo 🔧 Creating .env file...
    copy env.example .env
    echo ✅ .env file created. You can edit it if needed.
) else (
    echo ✅ .env file already exists
)

echo.
echo 🎉 Setup complete!
echo.
echo To start the application:
echo   Development mode: npm run dev
echo   Server only:      npm run server
echo   Client only:      npm run client
echo.
echo The app will be available at:
echo   - Client: http://localhost:3000
echo   - Server: http://localhost:3001
echo.
echo Happy video calling! 🎥
pause

