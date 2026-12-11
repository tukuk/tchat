/**
 * T Chat Status & Statistics Script
 * Prints active users, database size, media storage usage, and system stats.
 */
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'chat.json');
const MEDIA_DIR = path.join(__dirname, '..', 'data', 'chat-media');

console.log('=== T CHAT SYSTEM STATUS ===');
console.log('Node version:', process.version);
console.log('Platform:', process.platform, process.arch);
console.log('Memory usage:', Math.round(process.memoryUsage().rss / 1024 / 1024), 'MB');
console.log('Uptime:', Math.round(process.uptime()), 'seconds');

try {
  if (fs.existsSync(DATA_FILE)) {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const stat = fs.statSync(DATA_FILE);
    const data = JSON.parse(raw);
    console.log('\n--- Database Stats ---');
    console.log('Data file size:', Math.round(stat.size / 1024), 'KB');
    console.log('Registered users:', Object.keys(data.users || {}).length);
    console.log('Active sessions:', Object.keys(data.sessions || {}).length);
    console.log('Rooms created:', Object.keys(data.rooms || {}).length);
  } else {
    console.log('\n--- Database Stats ---');
    console.log('chat.json not found yet.');
  }

  if (fs.existsSync(MEDIA_DIR)) {
    const files = fs.readdirSync(MEDIA_DIR);
    let totalSize = 0;
    for (const f of files) {
      try {
        const st = fs.statSync(path.join(MEDIA_DIR, f));
        totalSize += st.size;
      } catch {}
    }
    console.log('Media files stored:', files.length);
    console.log('Total media size:', Math.round(totalSize / 1024 / 1024 * 100) / 100, 'MB');
  }
} catch (e) {
  console.error('Error reading stats:', e.message);
}
console.log('============================');
