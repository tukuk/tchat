'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { server } = require('../../index');

test('HTTP server serves health, app, manifest, and Sound Wave assets', async (t) => {
  await new Promise((resolve, reject) => {
    const onError = (error) => reject(error);
    server.once('error', onError);
    server.listen(0, '127.0.0.1', () => {
      server.off('error', onError);
      resolve();
    });
  });
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const base = `http://127.0.0.1:${server.address().port}`;
  const get = (route) => fetch(base + route, { headers: { connection: 'close' } });

  const health = await get('/health');
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true });

  const checks = [
    ['/', /<title>T Chat/],
    ['/manifest-chat.json', /T Chat/],
    ['/libs/ggwave-js.min.js', /GGWave/],
    ['/libs/ggwave-js.LICENSE', /MIT License/i]
  ];
  for (const [route, content] of checks) {
    const response = await get(route);
    assert.equal(response.status, 200, `${route} should be served`);
    assert.match(await response.text(), content, `${route} should contain the expected content`);
  }
});