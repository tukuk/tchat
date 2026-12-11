'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
const files = [
  'index.js',
  'src/chat.js',
  'sms.js',
  'chat-theme.js',
  'backend-routes.js',
  'public/libs/ggwave-js.min.js',
  'scripts/check-syntax.js',
  'scripts/health-check.js'
];

for (const file of files) {
  execFileSync(process.execPath, ['--check', path.join(root, file)], { stdio: 'inherit' });
}

console.log(`[syntax] ${files.length} JavaScript files passed.`);