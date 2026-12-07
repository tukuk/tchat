'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createRateLimiter } = require('../../src/rate-limit');

function invoke(limiter, ip) {
  const result = { status: 200, headers: {}, body: null, next: false };
  const req = { ip };
  const res = {
    set(name, value) { result.headers[name] = value; return this; },
    status(code) { result.status = code; return this; },
    json(body) { result.body = body; return this; },
  };
  limiter(req, res, () => { result.next = true; });
  return result;
}

test('rate limiter rejects requests over the limit per client and sets Retry-After', () => {
  const limit = createRateLimiter({ windowMs: 60e3, max: 2, keyPrefix: 'test:' });
  assert.equal(invoke(limit, '192.0.2.1').next, true);
  assert.equal(invoke(limit, '192.0.2.1').next, true);
  const blocked = invoke(limit, '192.0.2.1');
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers['Retry-After'], '60');
  assert.equal(blocked.body.error, 'Too many requests. Please try again later.');
  assert.equal(invoke(limit, '192.0.2.2').next, true, 'limits are isolated per client');
});