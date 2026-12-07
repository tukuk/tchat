'use strict';

const os = require('node:os');
const { performance } = require('node:perf_hooks');
const chat = require('../src/chat');

const MAX_CLIENTS = 1_000_000;
const DEFAULT_CLIENTS = 10_000;
const HEAVY_TEST_THRESHOLD = 100_000;

function parseArgs(args) {
  let clients = DEFAULT_CLIENTS;
  let confirmHeavy = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--clients') {
      clients = Number(args[++i]);
    } else if (args[i].startsWith('--clients=')) {
      clients = Number(args[i].slice('--clients='.length));
    } else if (args[i] === '--confirm-heavy') {
      confirmHeavy = true;
    } else if (args[i] === '--help') {
      console.log('Usage: npm run test:scale -- [--clients N] [--confirm-heavy]');
      console.log(`Simulates up to ${MAX_CLIENTS.toLocaleString()} in-memory SSE clients; it opens no network connections.`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${args[i]}`);
    }
  }

  if (!Number.isSafeInteger(clients) || clients < 1 || clients > MAX_CLIENTS) {
    throw new Error(`--clients must be an integer from 1 to ${MAX_CLIENTS.toLocaleString()}.`);
  }
  if (clients > HEAVY_TEST_THRESHOLD && !confirmHeavy) {
    throw new Error(`More than ${HEAVY_TEST_THRESHOLD.toLocaleString()} synthetic clients needs --confirm-heavy.`);
  }
  return clients;
}

function run() {
  const clients = parseArgs(process.argv.slice(2));
  const memoryBefore = process.memoryUsage();
  let delivered = 0;
  const sink = {
    send() { delivered++; },
    ping() {},
    close() {},
  };

  chat.clearSinks();
  const attachStarted = performance.now();
  try {
    for (let id = 1; id <= clients; id++) {
      if (!chat.attachSink(id, sink)) throw new Error(`Synthetic client ${id} was rejected.`);
    }
    const attachMs = performance.now() - attachStarted;

    const broadcastStarted = performance.now();
    chat.pub('scale-test', { ok: true });
    const broadcastMs = performance.now() - broadcastStarted;
    if (delivered !== clients) {
      throw new Error(`Expected ${clients} deliveries, got ${delivered}.`);
    }

    const memoryAfter = process.memoryUsage();
    console.log(JSON.stringify({
      benchmark: 'in-process SSE sink registry and fan-out',
      syntheticClients: clients,
      accepted: clients,
      broadcastDeliveries: delivered,
      attachMs: Number(attachMs.toFixed(2)),
      broadcastMs: Number(broadcastMs.toFixed(2)),
      heapUsedDeltaMiB: Number(((memoryAfter.heapUsed - memoryBefore.heapUsed) / 1024 / 1024).toFixed(2)),
      rssDeltaMiB: Number(((memoryAfter.rss - memoryBefore.rss) / 1024 / 1024).toFixed(2)),
      hostFreeMemoryMiB: Number((os.freemem() / 1024 / 1024).toFixed(2)),
      networkConnectionsOpened: 0,
      note: 'Synthetic process-local sinks only; this does not test real HTTP/WebRTC clients or prove production capacity.',
    }, null, 2));
  } finally {
    chat.clearSinks();
  }
}

try {
  run();
} catch (error) {
  console.error(`[scale-test] ${error.message}`);
  process.exitCode = 1;
}