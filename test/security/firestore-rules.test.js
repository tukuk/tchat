'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Firestore rules do not grant public reads or writes', () => {
  const rules = fs.readFileSync(path.join(__dirname, '../../firestore.rules'), 'utf8');
  assert.match(rules, /allow\s+read,\s*write:\s*if\s+false\s*;/);
  assert.doesNotMatch(rules, /allow\s+read,\s*write:\s*if\s+true\s*;/);
});