'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const pub = path.join(root, 'public');

// Sync public/ assets to repository root so GitHub Pages (chat.tukuk.org)
// works identically whether publishing from the main branch root or ./public.
const files = [
  'index.html',
  'theme.css',
  'theme.js',
  'chat-theme.js',
  'manifest-chat.json',
];
for (const f of files) {
  const src = path.join(pub, f);
  const dst = path.join(root, f);
  if (fs.existsSync(src)) fs.copyFileSync(src, dst);
}

for (const dir of ['icons', 'libs']) {
  const srcDir = path.join(pub, dir);
  const dstDir = path.join(root, dir);
  if (fs.existsSync(srcDir)) {
    fs.cpSync(srcDir, dstDir, { recursive: true, force: true });
  }
}

fs.writeFileSync(path.join(root, '.nojekyll'), '');
console.log('[pages-sync] Synced public/ -> root for GitHub Pages (chat.tukuk.org).');
