const express = require('express');
const http = require('http');
const cors = require('cors');
const compression = require('compression');
const path = require('path');
const fs = require('fs');

// Load .env if present
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
      const m = line.match(/^([^#\s=]+)=(.*)$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
    }
  }
} catch { /* ignore */ }

const chat = require('./src/chat');

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(compression());
app.use(express.json({ limit: '64mb' }));
app.use(express.urlencoded({ extended: true, limit: '64mb' }));

app.get('/health', (_req, res) => res.status(200).json({ ok: true }));

// Serve static chat client
app.use(express.static(path.join(__dirname, 'public')));

// Mount chat API and WebSocket
chat.mount(app, {
  server,
  config: {
    host: process.env.HOST || '127.0.0.1',
    port: Number(process.env.PORT) || 3002
  }
});

const PORT = process.env.PORT || 3002;
const HOST = process.env.HOST || '0.0.0.0';

module.exports = { app, server };

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`[tchat] T Chat Messenger running at http://${HOST}:${PORT}`);
  });
}
