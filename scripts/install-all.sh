#!/bin/bash
# ==========================================
# T Chat — Full Automated Setup & Installer
# Works on Ubuntu/Debian, VPS, and Android Termux
# ==========================================

set -e

echo "=========================================="
echo "🚀 T Chat Automated Installer & Setup"
echo "=========================================="

# 1. Check Node.js
if ! command -v node &> /dev/null; then
    echo "[-] Node.js not found. Installing Node.js..."
    if command -v pkg &> /dev/null; then
        # Termux
        pkg update && pkg install -y nodejs git
    elif command -v apt-get &> /dev/null; then
        # Debian/Ubuntu
        sudo apt-get update && sudo apt-get install -y nodejs npm git
    else
        echo "[!] Please install Node.js v18+ manually."
        exit 1
    fi
else
    echo "[✓] Node.js is already installed: $(node -v)"
fi

# 2. Install Dependencies
echo "[+] Installing project dependencies..."
npm install --production

# 3. Ensure PM2 for process management & auto-restart
if ! command -v pm2 &> /dev/null; then
    echo "[+] Installing PM2 process manager..."
    npm install -g pm2 || sudo npm install -g pm2
else
    echo "[✓] PM2 is already installed."
fi

# 4. Start with PM2 (Auto-start & Auto-recover)
echo "[+] Starting T Chat via PM2..."
pm2 delete tchat 2>/dev/null || true
pm2 start index.js --name "tchat" --env production
pm2 save

# Setup PM2 startup hook if possible
if command -v systemctl &> /dev/null; then
    echo "[+] Configuring systemd startup hook..."
    pm2 startup systemd -u $(whoami) --hp $HOME 2>/dev/null || true
fi

# 5. Set up Cron job for Auto Backup (Daily at midnight)
echo "[+] Configuring automated backup cron job..."
BACKUP_CMD="cd $(pwd) && npm run backup >> $(pwd)/backups/backup.log 2>&1"
(crontab -l 2>/dev/null | grep -v "npm run backup"; echo "0 0 * * * $BACKUP_CMD") | crontab - 2>/dev/null || echo "[!] Cron not available in this environment (Termux/sandbox) — backups can be run manually via 'npm run backup'."

echo "=========================================="
echo "✨ T Chat Setup Complete & Fully Automated!"
echo "------------------------------------------"
echo "• Server running on port 3000 / 3001"
echo "• Auto-restart on crash/reboot enabled via PM2"
echo "• Run 'npm run status' to check statistics"
echo "• Run 'npm run backup' for manual backups"
echo "=========================================="
