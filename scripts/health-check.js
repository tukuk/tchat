/**
 * T Chat Health Check Script
 * Verifies that the Express server responds and chat.json is valid.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, '..', 'data', 'chat.json');

console.log('[HealthCheck] Checking T Chat server status...');

// 1. Check data file
try {
  if (fs.existsSync(DATA_FILE)) {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    const usersCount = Object.keys(data.users || {}).length;
    const roomsCount = Object.keys(data.rooms || {}).length;
    console.log(`[HealthCheck] ✓ chat.json is valid. Users: ${usersCount}, Rooms: ${roomsCount}`);
  } else {
    console.log('[HealthCheck] ℹ chat.json not created yet (will be created on first start).');
  }
} catch (err) {
  console.error('[HealthCheck] ✗ chat.json is corrupt or invalid JSON:', err.message);
  process.exit(1);
}

// 2. Check HTTP endpoint
const req = http.get(`http://127.0.0.1:${PORT}/api/chat/me`, res => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(body);
      console.log(`[HealthCheck] ✓ Server responding on port ${PORT}. Status code: ${res.statusCode}`);
      console.log(`[HealthCheck] ✓ API response:`, json);
      process.exit(0);
    } catch {
      console.log(`[HealthCheck] ✓ Server online (status ${res.statusCode}), but response was non-JSON.`);
      process.exit(0);
    }
  });
});

req.on('error', err => {
  console.warn(`[HealthCheck] ⚠ Server not running on port ${PORT} (${err.message}). Start with 'npm start' or 'pm2 start'.`);
  process.exit(2);
});
