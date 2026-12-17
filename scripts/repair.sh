#!/usr/bin/env bash
# ==============================================================================
# T Chat Self-Healing & Emergency Repair Script
# Repairs database corruption, permissions, dependencies, and restarts server.
# ==============================================================================
set -euo pipefail

APP_DIR="/opt/tchat"
DATA_FILE="$APP_DIR/data/chat.json"
BACKUP_DIR="$APP_DIR/backups"

echo "=== 🛠️ [T Chat Repair] Memulakan Pembaikan Automatik ==="

cd "$APP_DIR" || exit 1

# 1. Betulkan hak akses / kebenaran fail (Permissions)
echo "[1/5] Membetulkan hak akses fail & folder..."
mkdir -p "$APP_DIR/data" "$APP_DIR/data/chat-media" "$APP_DIR/backups"
chmod -R 755 "$APP_DIR/data" "$APP_DIR/data/chat-media" 2>/dev/null || true

# 2. Semak dan baiki integriti data/chat.json
echo "[2/5] Menyemak integriti pangkalan data chat.json..."
if [ -f "$DATA_FILE" ]; then
  if ! node -e "JSON.parse(require('fs').readFileSync('$DATA_FILE'))" >/dev/null 2>&1; then
    echo "⚠️ Ralat: data/chat.json rosak! Mencari sandaran terkini..."
    LATEST_BACKUP=$(ls -td "$BACKUP_DIR"/backup-*/chat.json 2>/dev/null | head -n 1 || true)
    if [ -n "$LATEST_BACKUP" ] && [ -f "$LATEST_BACKUP" ]; then
      cp "$LATEST_BACKUP" "$DATA_FILE"
      echo "✅ Berjaya memulihkan data/chat.json daripada sandaran: $LATEST_BACKUP"
    else
      echo "⚠️ Tiada sandaran ditemui. Mengeset semula pangkalan data asas..."
      echo '{"users":{},"sessions":{},"rooms":{},"messages":{}}' > "$DATA_FILE"
      echo "✅ chat.json baharu telah dicipta."
    fi
  else
    echo "✅ Pangkalan data chat.json berada dalam keadaan sah."
  fi
else
  echo '{"users":{},"sessions":{},"rooms":{},"messages":{}}' > "$DATA_FILE"
  echo "✅ chat.json baharu dicipta."
fi

# 3. Semak integriti sintaks kod
echo "[3/5] Menyemak sintaks kod aplikasi..."
if ! node scripts/check-syntax.js; then
  echo "❌ Ralat sintaks ditemui pada kod JS!"
else
  echo "✅ Sintaks kod disahkan bersih."
fi

# 4. Semak node_modules
echo "[4/5] Menyemak pakej pergantungan (node_modules)..."
if [ ! -d "node_modules" ] || [ ! -f "node_modules/express/package.json" ]; then
  echo "⚠️ node_modules hilang atau tidak lengkap. Memasang semula..."
  npm install --production --no-fund --no-audit
fi

# 5. Memulakan semula servis T Chat
echo "[5/5] Memulakan semula servis T Chat..."
if command -v systemctl >/dev/null 2>&1 && systemctl list-unit-files | grep -q "^tchat.service"; then
  systemctl restart tchat.service || true
  echo "✅ Servis systemd tchat.service di-restart."
elif command -v pm2 >/dev/null 2>&1 && pm2 list | grep -q "tchat"; then
  pm2 restart tchat || true
  echo "✅ PM2 process tchat di-restart."
else
  echo "ℹ️ Menjalankan T Chat melalui Node di latar belakang..."
  pkill -f "node index.js" 2>/dev/null || true
  nohup node index.js > "$APP_DIR/data/server.log" 2>&1 &
  echo "✅ T Chat dimulakan di latar belakang (PID: $!)."
fi

echo "=== ✨ [T Chat Repair] Pembaikan Selesai! ==="
