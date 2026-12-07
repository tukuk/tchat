'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../..');
const publicDir = path.join(root, 'public');

test('served T Chat page has its title, backend client and valid inline scripts', () => {
  const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  assert.match(html, /<title>T Chat/);
  assert.match(html, /\/api\/chat/);

  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)]
    .map((match) => match[1].trim()).filter(Boolean);
  assert.ok(scripts.length, 'the page includes its chat client');
  for (const script of scripts) assert.doesNotThrow(() => new vm.Script(script));
});

test('T Chat PWA icon references resolve inside the public directory', () => {
  const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  const manifest = JSON.parse(fs.readFileSync(path.join(publicDir, 'manifest-chat.json'), 'utf8'));
  const htmlIcons = [...html.matchAll(/(?:src|href)="(\/icons\/apps\/chat[^"]*)"/g)]
    .map((match) => match[1].split('?')[0]);
  const iconPaths = new Set([...htmlIcons, ...manifest.icons.map((icon) => icon.src)]);

  assert.ok(htmlIcons.length, 'the page declares its logo asset');
  for (const iconPath of iconPaths) {
    const file = path.join(publicDir, iconPath.replace(/^\/+/, ''));
    assert.ok(fs.existsSync(file), `${iconPath} must exist in the public directory`);
  }
});

test('Sound Wave decoder and its MIT license are installed at the served paths', () => {
  const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  assert.match(html, /import\('\/libs\/ggwave-js\.min\.js'\)/);
  assert.ok(fs.existsSync(path.join(publicDir, 'libs', 'ggwave-js.min.js')));
  const license = fs.readFileSync(path.join(publicDir, 'libs', 'ggwave-js.LICENSE'), 'utf8');
  assert.match(license, /MIT License/i);
});

test('WebRTC call setup overlaps ICE lookup and adapts video for slow and group calls', () => {
  const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  assert.match(html, /iceCandidatePoolSize: 1/);
  assert.match(html, /AbortController/);
  assert.match(html, /function getMedia\(kind, group\)/);
  assert.match(html, /const lowBandwidth = group \|\| lite/);
  assert.match(html, /width: \{ ideal: lowBandwidth \? 320 : 640 \}/);
  assert.match(html, /frameRate: \{ ideal: lowBandwidth \? 15 : 24 \}/);
  assert.equal((html.match(/const iceReady = refreshIce\(\);/g) || []).length, 4);
  assert.match(html, /await iceReady;/);
});