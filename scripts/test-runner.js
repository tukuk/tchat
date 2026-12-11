/**
 * T Chat Test Runner Script
 * Runs chat tests and syntax checks.
 */
const { execSync } = require('child_process');

console.log('[TestRunner] Running syntax check & tests...');
try {
  execSync('node --check index.js', { stdio: 'inherit' });
  execSync('node --check src/chat.js', { stdio: 'inherit' });
  console.log('[TestRunner] ✓ Syntax check passed.');

  if (require('fs').existsSync('test/unit/chat.test.js')) {
    execSync('node --test test/unit/chat.test.js', { stdio: 'inherit' });
  } else {
    console.log('[TestRunner] ℹ No chat unit tests found.');
  }
} catch (err) {
  console.error('[TestRunner] ✗ Tests failed:', err.message);
  process.exit(1);
}
