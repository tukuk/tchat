#!/bin/bash
# ==========================================================
# T Chat — Full Hybrid Automated Installer (Termux & VPS)
# Auto Install, Auto Update, Auto PM2, Auto Cloudflare State
# ==========================================================

set -e

echo "=========================================================="
echo "🚀 T Chat Full Hybrid Automated Installer & Setup"
echo "=========================================================="

# 1. Ensure Cloudflare config & state directories exist (Fixes Termux mkdir issue)
echo "[+] Initializing Cloudflare state and config directories..."
mkdir -p ~/.config/cloudflare/state
mkdir -p ~/.cloudflared

# 2. Check Node.js
if ! command -v node &> /dev/null; then
    echo "[-] Node.js not found. Installing Node.js..."
    if command -v pkg &> /dev/null; then
        pkg update && pkg install -y nodejs git cloudflared
    elif command -v apt-get &> /dev/null; then
        sudo apt-get update && sudo apt-get install -y nodejs npm git cloudflared
    else
        echo "[!] Please install Node.js v18+ manually."
        exit 1
    fi
else
    echo "[✓] Node.js is already installed: $(node -v)"
fi

# 3. Install Dependencies
echo "[+] Installing project dependencies..."
npm install --omit=dev || npm install

# 4. Ensure PM2 for process management & auto-restart
if ! command -v pm2 &> /dev/null; then
    echo "[+] Installing PM2 process manager..."
    npm install -g pm2 || sudo npm install -g pm2
else
    echo "[✓] PM2 is already installed."
fi

# 5. Start with PM2 (Auto-start & Auto-recover)
echo "[+] Starting T Chat via PM2 on port 3001..."
pm2 delete tchat 2>/dev/null || true
PORT=3001 HOST=0.0.0.0 NODE_ENV=production pm2 start index.js --name "tchat"
pm2 save

# 6. Create Auto-Update Helper Script (/opt/tchat/scripts/update.sh or ~/tchat/scripts/update.sh)
cat << 'EOF' > scripts/update.sh
#!/bin/bash
echo "🔄 Pulling latest updates from GitHub..."
git pull origin main
echo "📦 Installing dependencies..."
npm install --omit=dev
echo "🔄 Restarting T Chat via PM2..."
pm2 restart tchat
echo "✨ Update complete!"
EOF
chmod +x scripts/update.sh

echo "=========================================================="
echo "✨ T Chat Full Hybrid Setup Complete!"
echo "----------------------------------------------------------"
echo "• App running on port 3001 (PM2 managed)"
echo "• Auto-restart on reboot/crash enabled"
echo "• Run 'npm run status' to view metrics"
echo "• Run 'bash scripts/update.sh' to pull & update automatically"
echo "=========================================================="
