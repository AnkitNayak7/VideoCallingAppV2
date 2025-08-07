const http = require('http');
const net = require('net');

const HOST = '192.168.29.139';
const SERVER_PORT = 3001;
const CLIENT_PORT = 3000;

console.log('🔍 Testing network connectivity...\n');

// Test server connectivity
console.log(`📡 Testing server connection to ${HOST}:${SERVER_PORT}...`);
const serverTest = net.createConnection(SERVER_PORT, HOST, () => {
  console.log('✅ Server is accessible!');
  serverTest.destroy();
});

serverTest.on('error', (err) => {
  console.log('❌ Server connection failed:', err.message);
  console.log('💡 Make sure the server is running with: npm run server');
});

// Test client connectivity
console.log(`🌐 Testing client connection to ${HOST}:${CLIENT_PORT}...`);
const clientTest = net.createConnection(CLIENT_PORT, HOST, () => {
  console.log('✅ Client is accessible!');
  clientTest.destroy();
});

clientTest.on('error', (err) => {
  console.log('❌ Client connection failed:', err.message);
  console.log('💡 Make sure the client is running with: cd client && npm start');
});

// Test HTTP response
console.log(`🌍 Testing HTTP response from ${HOST}:${CLIENT_PORT}...`);
const req = http.get(`http://${HOST}:${CLIENT_PORT}`, (res) => {
  console.log(`✅ HTTP response received: ${res.statusCode}`);
  if (res.statusCode === 200) {
    console.log('🎉 Everything is working! You can access the app from other devices.');
  }
});

req.on('error', (err) => {
  console.log('❌ HTTP request failed:', err.message);
});

req.setTimeout(5000, () => {
  console.log('⏰ HTTP request timed out');
  req.destroy();
});

console.log('\n📋 Troubleshooting steps:');
console.log('1. Make sure both server and client are running');
console.log('2. Check Windows Firewall settings');
console.log('3. Ensure both devices are on the same network');
console.log('4. Try accessing http://192.168.29.139:3000 from the other laptop');
