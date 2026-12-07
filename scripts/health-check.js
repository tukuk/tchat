'use strict';

const fs = require('node:fs');
const path = require('node:path');

const endpoint = process.env.TCHAT_HEALTH_URL || `http://127.0.0.1:${process.env.PORT || 3002}/health`;
const dataFile = path.join(__dirname, '..', 'data', 'chat.json');
const attempts = 10;
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function verifyChatStore() {
  if (!fs.existsSync(dataFile)) {
    console.log('[health] chat.json has not been created yet.');
    return;
  }

  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const users = Object.keys(data.users || {}).length;
  const rooms = Object.keys(data.rooms || {}).length;
  console.log(`[health] chat.json is valid (${users} users, ${rooms} rooms).`);
}

async function checkHealth() {
  let lastError;

  try {
    verifyChatStore();
  } catch (error) {
    console.error(`[health] chat.json is corrupt or invalid JSON: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetch(endpoint, { signal: AbortSignal.timeout(2000) });
      const body = await response.json().catch(() => null);
      if (response.ok && body && body.ok === true) {
        console.log(`[health] T Chat is healthy at ${endpoint}`);
        return;
      }
      lastError = new Error(`unexpected response: HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }

    if (attempt < attempts) await delay(1000);
  }

  console.error(`[health] T Chat did not become healthy at ${endpoint}: ${lastError.message}`);
  process.exitCode = 1;
}

checkHealth();