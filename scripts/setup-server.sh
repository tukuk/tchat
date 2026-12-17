#!/usr/bin/env bash
# ==============================================================================
# T Chat One-Command Setup & Auto-Installer for New Servers
# Automated installation, systemd service configuration, watchdog setup & startup.
# Usage: sudo bash scripts/setup-server.sh
# ==============================================================================
set -euo pipefail

RED='\033[0;31m'; GREEN='\033[0;32m'; BLUE='\033[0;34m'; YELLOW='\033[1;33m'; NC='\033[0m'
ok()   { echo -e "${GREEN}✓ $*${NC}"; }
info() { echo -e "${BLUE}➜ $*${NC}"; }
warn() { echo -e "${YELLOW}! $*${NC}"; }
die()  { echo -e "${RED}✗ $*${NC}"; exit 1; }

INSTALL_DIR="/opt/tchat"
REPO_URL="git@github.com:tukuk/tchat.git"

echo -e "${BLUE}========================================================${NC}"
echo -e "${GREEN}  🚀 T Chat Messenger — Auto Setup & Server Deployment  ${NC}"
echo -e "${BLUE}========================================================${NC}"

# 1. Pastikan pengguna menjalankan sebagai Root/Sudo
if [[ $EUID -ne 0 ]]; then
  if command -v sudo >/dev/null; then
    exec sudo bash "$0" "$@"
  fi
  die "Perlu hak akses root (Guna: sudo bash scripts/setup-server.sh)"
fi

# 2. Kemaskini pakej sistem & pasang pakej asas
info "[1/6] Menyemak dan memasang pakej asas..."
if command -v apt-get >/dev/null 2>&1; then
  apt-get update -y -qq >/dev/null 2>&1 || true
  apt-get install -y -qq curl wget git rsync ca-certificates >/dev/null 2>&1 || true
fi
ok "Pakej asas sedia."

# 3. Pasang Node.js jika belum wujud
info "[2/6] Menyemak persekitaran Node.js..."
if ! command -v node >/dev/null 2>&1 || [[ "$(node -v | cut -c2-3)" -lt 18 ]]; then
  info "Memasang Node.js 22 LTS..."
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null 2>&1 || true
  apt-get install -y -qq nodejs >/dev/null 2>&1 || true
fi
command -v node >/dev/null 2>&1 || die "Gagal memasang Node.js."
ok "Node.js $(node -v) & npm $(npm -v) sedia."

# 4. Sediakan direktori aplikasi /opt/tchat
info "[3/6] Menyediakan direktori projek ($INSTALL_DIR)..."
mkdir -p "$INSTALL_DIR"
CURRENT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if [[ "$CURRENT_DIR" != "$INSTALL_DIR" ]]; then
  info "Menyalin fail aplikasi ke $INSTALL_DIR..."
  rsync -a --delete --exclude node_modules --exclude data --exclude backups "$CURRENT_DIR/" "$INSTALL_DIR/"
fi

cd "$INSTALL_DIR"
mkdir -p data data/chat-media backups

# 5. Pasang pakej pergantungan npm & semak sintaks
info "[4/6] Memasang dependencies & menjalankan semakan..."
npm install --production --no-audit --no-fund
npm run test:syntax || warn "Amaran sintaks dikesan."
ok "Pergantungan npm selesai dipasang."

# 6. Konfigurasi Systemd Service & Watchdog Timer
info "[5/6] Mengonfigurasi Systemd Service & Watchdog Timer..."
if command -v systemctl >/dev/null 2>&1; then
  cp "$INSTALL_DIR/deploy/tchat.service" /etc/systemd/system/tchat.service 2>/dev/null || cat > /etc/systemd/system/tchat.service << EOF
[Unit]
Description=T Chat Messenger Service
After=network-online.target
StartLimitIntervalSec=0

[Service]
Type=simple
WorkingDirectory=$INSTALL_DIR
ExecStart=$(command -v node) index.js
Restart=always
RestartSec=3
Environment=NODE_ENV=production
Environment=PORT=3002
Environment=HOST=0.0.0.0

[Install]
WantedBy=multi-user.target
EOF

  cp "$INSTALL_DIR/deploy/tchat-watchdog.service" /etc/systemd/system/tchat-watchdog.service 2>/dev/null || true
  cp "$INSTALL_DIR/deploy/tchat-watchdog.timer" /etc/systemd/system/tchat-watchdog.timer 2>/dev/null || true

  systemctl daemon-reload
  systemctl enable --now tchat.service >/dev/null 2>&1 || true
  systemctl enable --now tchat-watchdog.timer >/dev/null 2>&1 || true
  ok "Systemd Service (tchat.service) & Watchdog Timer (tchat-watchdog.timer) diaktifkan!"
fi

# 7. Semakan kesihatan akhir
info "[6/6] Menyemak status servis..."
sleep 2
if command -v systemctl >/dev/null 2>&1; then
  SYSTEMD_STATUS="$(systemctl is-active tchat.service 2>/dev/null || echo 'inactive')"
  info "Status tchat.service: $SYSTEMD_STATUS"
fi

HEALTH_CODE=$(curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:3002/api/chat/health 2>/dev/null || echo "000")
if [[ "$HEALTH_CODE" == "200" ]]; then
  ok "T Chat kini BERJAYA beroperasi di http://127.0.0.1:3002 (HTTP 200)!"
else
  warn "Pelayan sedang dimulakan. Semak status dengan: node scripts/status.js atau journalctl -u tchat.service"
fi

echo -e "${BLUE}========================================================${NC}"
echo -e "${GREEN}  ✨ PEMPASANGAN SELESAI & SERVIS AKTIF!                ${NC}"
echo -e "  Direktori: $INSTALL_DIR"
echo -e "  Log Servis: journalctl -u tchat.service -f"
echo -e "  Arahan Baiki: npm run server:repair"
echo -e "  Arahan Monitor: npm run status"
echo -e "${BLUE}========================================================${NC}"
