'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const themeApi = require('../../chat-theme');

const theme = {
  version: 1,
  name: 'Ocean',
  colors: {
    background: '#101820', panel: '#17232d', line: '#314554', text: '#eef7fb',
    muted: '#a8bbc6', accent: '#43b7d1', accentFill: '#087b94',
    chatBackground: '#102d3a', chatBackgroundAlt: '#0a202b'
  }
};

test('theme import accepts the documented palette and rejects unsafe values', () => {
  assert.equal(themeApi.parse(JSON.stringify(theme)).name, 'Ocean');
  assert.throws(() => themeApi.parse('<style>body{display:none}</style>'), /JSON/);
  assert.throws(() => themeApi.parse(JSON.stringify({ ...theme, version: 2 })), /version/i);
  assert.throws(() => themeApi.parse(JSON.stringify({ ...theme, colors: { ...theme.colors, accent: 'url(https://evil.test)' } })), /color/i);
  assert.throws(() => themeApi.parse(JSON.stringify({ ...theme, colors: { ...theme.colors, script: 'alert(1)' } })), /unsupported color/i);
});

test('theme import normalizes short hexadecimal colors', () => {
  const normalized = themeApi.parse(JSON.stringify({
    ...theme,
    colors: { ...theme.colors, accent: '#abc' }
  }));
  assert.equal(normalized.colors.accent, '#aabbcc');
});

test('theme apply and clear update only the expected CSS custom properties', () => {
  const values = new Map();
  const style = { setProperty: (key, value) => values.set(key, value), removeProperty: (key) => values.delete(key) };

  themeApi.apply(theme, { style });
  assert.equal(values.get('--bg'), '#101820');
  assert.equal(values.get('--chat-wall-2'), '#0a202b');
  assert.equal(values.get('--chat-bubble-text'), '#eef7fb');
  themeApi.clear({ style });
  assert.equal(values.size, 0);
});