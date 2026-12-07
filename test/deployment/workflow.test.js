'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'deploy.yml'), 'utf8');

test('package exposes syntax, test-suite, build, and health commands', () => {
  for (const script of [
    'test', 'test:syntax', 'test:unit', 'test:integration', 'test:smoke',
    'test:security', 'test:deployment', 'test:watch', 'build', 'health'
  ]) {
    assert.ok(pkg.scripts[script], `npm script ${script} must exist`);
  }
  assert.match(pkg.scripts.test, /test:unit/);
  assert.match(pkg.scripts.test, /test:integration/);
  assert.match(pkg.scripts.test, /test:security/);
  assert.match(pkg.scripts.test, /test:deployment/);
});

test('deployment runs tests and build before restart, then checks the live service', () => {
  const restartAt = workflow.indexOf('name: Restart PM2 Service');
  const healthAt = workflow.indexOf('name: Verify deployed service');
  assert.ok(restartAt > 0, 'workflow restarts the deployed service');
  assert.ok(healthAt > restartAt, 'health check runs after restart');
  assert.match(workflow.slice(0, restartAt), /npm test/);
  assert.match(workflow.slice(0, restartAt), /npm run build/);
  assert.match(workflow.slice(healthAt), /npm run health/);
});