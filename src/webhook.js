'use strict';
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const WEBHOOK_FILE = path.join(__dirname, '..', 'data', 'webhooks.json');

function loadWebhooks() {
  try {
    if (fs.existsSync(WEBHOOK_FILE)) {
      return JSON.parse(fs.readFileSync(WEBHOOK_FILE, 'utf8'));
    }
  } catch {}
  return [];
}

function saveWebhooks(hooks) {
  const dir = path.dirname(WEBHOOK_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(WEBHOOK_FILE, JSON.stringify(hooks, null, 2));
}

async function triggerWebhook(event, payload) {
  const hooks = loadWebhooks();
  const timestamp = Date.now();
  for (const hook of hooks) {
    if (hook.events && !hook.events.includes(event) && !hook.events.includes('*')) continue;
    const body = JSON.stringify({ event, timestamp, data: payload });
    const signature = crypto.createHmac('sha256', hook.secret || 'tukuk-secret').update(body).digest('hex');

    axios.post(hook.url, body, {
      headers: {
        'Content-Type': 'application/json',
        'X-Tchat-Event': event,
        'X-Tchat-Signature': signature,
      },
      timeout: 8000,
    }).catch(err => {
      console.error(`[Webhook] Gagal menghantar ke ${hook.url}:`, err.message);
    });
  }
}

function registerWebhookRoute(app) {
  app.post('/api/chat/webhook/register', (req, res) => {
    const { url, secret, events } = req.body || {};
    if (!url || typeof url !== 'string' || !url.startsWith('http')) {
      return res.status(400).json({ ok: false, error: 'URL sah diperlukan' });
    }
    const hooks = loadWebhooks();
    const newHook = {
      id: crypto.randomUUID(),
      url,
      secret: secret || crypto.randomBytes(16).toString('hex'),
      events: events || ['*'],
      createdAt: Date.now()
    };
    hooks.push(newHook);
    saveWebhooks(hooks);
    res.json({ ok: true, message: 'Webhook berjaya didaftarkan', webhook: { id: newHook.id, url: newHook.url, events: newHook.events } });
  });

  app.get('/api/chat/webhook/list', (req, res) => {
    const hooks = loadWebhooks();
    res.json({ ok: true, count: hooks.length, webhooks: hooks.map(h => ({ id: h.id, url: h.url, events: h.events, createdAt: h.createdAt })) });
  });
}

module.exports = { triggerWebhook, registerWebhookRoute };
