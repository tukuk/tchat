/**
 * T Chat Backup Script
 * Creates a timestamped backup of chat.json and chat-media into /backups/
 */
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const CHAT_JSON = path.join(DATA_DIR, 'chat.json');
const MEDIA_DIR = path.join(DATA_DIR, 'chat-media');
const BACKUP_ROOT = path.join(__dirname, '..', 'backups');

const ts = new Date().toISOString().replace(/[:.]/g, '-');
const targetDir = path.join(BACKUP_ROOT, `backup-${ts}`);

console.log(`[Backup] Creating backup at ${targetDir}...`);

try {
  fs.mkdirSync(targetDir, { recursive: true });

  if (fs.existsSync(CHAT_JSON)) {
    fs.copyFileSync(CHAT_JSON, path.join(targetDir, 'chat.json'));
    console.log('[Backup] ✓ chat.json backed up successfully.');
  }

  if (fs.existsSync(MEDIA_DIR)) {
    const targetMedia = path.join(targetDir, 'chat-media');
    fs.cpSync(MEDIA_DIR, targetMedia, { recursive: true, force: true });
    console.log('[Backup] ✓ chat-media folder backed up successfully.');
  }

  console.log(`[Backup] ✨ Success! Backup stored in backups/backup-${ts}`);
} catch (err) {
  console.error('[Backup] ✗ Backup failed:', err.message);
  process.exit(1);
}
