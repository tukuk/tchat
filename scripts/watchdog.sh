#!/usr/bin/env bash
# ==============================================================================
# T Chat Watchdog & Self-Healing Monitor
# Checks process status & HTTP health. Automatically restarts or repairs on failure.
# ==============================================================================
set -uo pipefail

APP_DIR="/opt/tchat"
LOG_FILE="$APP_DIR/data/watchdog.log"
FAIL_STAMP="/tmp/tchat-watchdog.fail"
PORT="${PORT:-3002}"
URL="http://127.0.0.1:${PORT}/api/chat/health"

mkdir -p "$APP_DIR/data"

log() {
  local msg="[$(date '+%Y-%m-%d %H:%M:%S')] [T-Chat Watchdog] $*"
  echo "$msg"
  echo "$msg" >> "$LOG_FILE" 2>/dev/null || true
}

# 1. Semak servis systemd jika wujud
if command -v systemctl >/dev/null 2>&1; then
  if systemctl list-unit-files | grep -q "^tchat.service"; then
    if ! systemctl is-active --quiet tchat.service; then
      log "⚠️ Servis tchat.service terhenti. Memulakan semula..."
      systemctl restart tchat.service || true
      sleep 2
    fi
  fi
fi

# 2. Uji sambungan HTTP Health Endpoint
HTTP_CODE=$(curl -s -o /dev/null -w '%{http_code}' -m 5 "$URL" 2>/dev/null || echo "000")

if [ "$HTTP_CODE" = "200" ]; then
  if [ -f "$FAIL_STAMP" ]; then
    log "✅ T Chat telah pulih sepenuhnya! (HTTP 200)"
    rm -f "$FAIL_STAMP"
  fi
  exit 0
fi

# 3. Jika HTTP gagal (Bukan 200)
FAIL_COUNT=$(cat "$FAIL_STAMP" 2>/dev/null || echo 0)
FAIL_COUNT=$((FAIL_COUNT + 1))
echo "$FAIL_COUNT" > "$FAIL_STAMP"

log "❌ Semakan kesihatan gagal (Percubaan $FAIL_COUNT) — HTTP Code: $HTTP_CODE untuk $URL"

if [ "$FAIL_COUNT" -ge 2 ]; then
  log "🔧 Ambang kegagalan dicapai. Menjalankan skrip pemulihan automatik (repair.sh)..."
  bash "$APP_DIR/scripts/repair.sh" 2>&1 | while IFS= read -r line; do log "  $line"; done
  rm -f "$FAIL_STAMP"
fi

exit 0
