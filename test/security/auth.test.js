'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const chat = require('../../src/chat');

function useTemporaryStore(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tchat-security-'));
  chat.setPath(path.join(dir, 'chat.json'));
  t.after(() => {
    chat.flush();
    fs.rmSync(dir, { recursive: true, force: true });
  });
}

test('passwords are hashed and invalid credentials are rejected', (t) => {
  useTemporaryStore(t);
  const registered = chat.register('SecureUser', 'correct-horse');
  assert.ok(registered.ok);
  assert.notEqual(registered.user.hash, 'correct-horse');
  assert.ok(chat.login('SecureUser', 'wrong-password').error);
  assert.ok(chat.login('SecureUser', 'correct-horse').ok);
});

test('session tokens cannot be forged and stop working after revocation', (t) => {
  useTemporaryStore(t);
  assert.ok(chat.register('SessionUser', 'pass1234').ok);
  const token = chat.issueSession('SessionUser');
  assert.ok(chat.userOf(token));
  assert.equal(chat.userOf('not-a-session-token'), null);
  chat.revoke(token);
  assert.equal(chat.userOf(token), null);
});