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
const { registerWebhookRoute } = require('./src/webhook');

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(compression());
app.use(express.json({ limit: '64mb' }));
app.use(express.urlencoded({ extended: true, limit: '64mb' }));

const BUILD_VERSION = Date.now().toString(36);
app.get('/api/version', (_req, res) => {
  res.status(200).json({ version: BUILD_VERSION, updated: new Date().toISOString() });
});

// Unified High-Speed Mesh Middleware for sms.tukuk.org, chat.tukuk.org, tchat.tukuk.org
app.use((req, res, next) => {
  const host = req.get('host') || '';
  if (host.includes('sms.') || host.includes('chat.') || host.includes('tchat.')) {
    res.setHeader('X-Tchat-Mesh', 'active');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
  }
  next();
});

app.get('/health', (_req, res) => res.status(200).json({ ok: true }));

// Auto-redirect /apps routes (avoid "Cannot GET /apps" on any T Chat domain)
app.get(['/apps', '/apps/'], (_req, res) => res.redirect(302, 'https://tukuk.org/apps'));
app.get(['/apps/chat', '/apps/chat/'], (_req, res) => res.redirect(302, '/'));
app.get('/apps/*', (req, res) => res.redirect(302, `https://tukuk.org${req.originalUrl}`));

// Mount webhook routes
registerWebhookRoute(app);

// Serve static chat client
app.use(express.static(path.join(__dirname, 'public')));

// Reliable APK download route
app.get('/downloads/tukuk-chat.apk', (req, res) => {
  const apkPath = path.join(__dirname, 'public', 'downloads', 'tukuk-chat.apk');
  if (fs.existsSync(apkPath)) {
    return res.download(apkPath, 'Tukuk-Chat-Beta.apk');
  }
  const altPath = path.join(__dirname, 'tukuk-chat.apk');
  if (fs.existsSync(altPath)) {
    return res.download(altPath, 'Tukuk-Chat-Beta.apk');
  }
  res.status(404).send('T Chat APK not found');
});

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
