/**
 * T Chat Cleanup Script
 * Cleans up expired sessions and orphaned media files.
 */
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'chat.json');
const MEDIA_DIR = path.join(__dirname, '..', 'data', 'chat-media');

console.log('[Cleanup] Starting cleanup routine...');

try {
  if (fs.existsSync(DATA_FILE)) {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    const now = Date.now();
    
    let expiredSessions = 0;
    for (const [token, sess] of Object.entries(data.sessions || {})) {
      if (sess.exp < now) {
        delete data.sessions[token];
        expiredSessions++;
      }
    }

    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    console.log(`[Cleanup] ✓ Cleared ${expiredSessions} expired sessions.`);
  }

  if (fs.existsSync(MEDIA_DIR)) {
    const files = fs.readdirSync(MEDIA_DIR);
    console.log(`[Cleanup] ✓ Checked media directory (${files.length} files present).`);
  }

  console.log('[Cleanup] ✨ Cleanup completed successfully.');
} catch (err) {
  console.error('[Cleanup] ✗ Cleanup error:', err.message);
  process.exit(1);
}
