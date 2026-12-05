const express = require('express');
const http = require('http');
const cors = require('cors');
const compression = require('compression');
const path = require('path');
const chat = require('./src/chat');

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(compression({
  filter: (req, res) => {
    if (req.path === '/api/chat/stream') return false;
    return compression.filter(req, res);
  }
}));
app.use(express.json({ limit: '64mb' }));
app.use(express.urlencoded({ extended: true, limit: '64mb' }));

// Serve static chat client
app.use(express.static(path.join(__dirname, 'public')));
app.get('/apps', (req, res) => res.redirect('/'));
app.get('/favicon.ico', (req, res) => res.sendFile(path.join(__dirname, 'public', 'icons', 'apps', 'chat.svg')));

const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '0.0.0.0';

// Mount chat API and WebSocket
chat.mount(app, {
  server,
  config: {
    host: HOST,
    port: PORT
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[tchat] T Chat Messenger running at http://${HOST}:${PORT}`);
});
