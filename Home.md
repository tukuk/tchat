# Welcome to the T Chat Wiki!

**T Chat** (`tchat.tukuk.org`) is a lightweight, high-performance real-time messaging and social application designed for fast, reliable communication across any network condition — from high-speed fiber to ultra-low-bandwidth 2G connections. Part of the **Tukuk ecosystem** (`tukuk.org`).

---

## 🌟 Key Features

* **Real-Time Messaging:** One-to-one direct messages (DMs), group chats, and open public rooms with instant delivery via Server-Sent Events (SSE) / WebSocket.
* **Rich Media Sharing:** Send images, videos, audio/voice notes, and documents with client-side compression.
* **Interactive Messages:** Reply to messages, add reactions, edit/delete messages, and real-time typing indicators / read receipts.
* **Voice & Video Calls:** Built-in WebRTC peer-to-peer calling capabilities.
* **2G Data-Saver Mode:** Optimized for low-bandwidth networks and flaky connections with offline outbox queuing.
* **Permanent Tukuk ID:** 6-digit permanent user identity so friendship survives name changes.
* **Social Feed & Stories:** Photo/video posts, 24-hour disappearing stories, and reactions.
* **Secure Local Session:** Scrypt password hashing, bearer-token session management, and self-contained JSON data storage (`data/chat.json`).

---

## 🚀 Quick Start & Installation

### Prerequisites
* [Node.js](https://nodejs.org/) (v18+ recommended)

### 1. Clone & Install
```bash
git clone https://github.com/tukuk/tchat.git
cd tchat
npm install
```

### 2. Start the Server (Port 3001)
```bash
npm start
```
Access the app in your browser at: `http://localhost:3001`

---

## ⚙️ Automated Setup & Management

T Chat comes with built-in automation scripts in the `scripts/` directory:

* **`npm run setup`** — Full automated installer (supports VPS Linux and Android Termux, configures PM2 auto-start & cron backups).
* **`npm run health`** — Verifies server health and database integrity.
* **`npm run backup`** — Creates timestamped backups in `backups/`.
* **`npm run status`** — Displays active users, database size, and memory usage.
* **`npm run clean`** — Cleans up expired sessions.

---

## 🌐 Hybrid Deployment (Cloudflare Tunnel & GitHub Actions)

* **Domain Routing**: `tchat.tukuk.org` points to `http://localhost:3001`.
* **Self-Hosted Runner (`tukuk`)**: Automated CI/CD deployment via GitHub Actions (`.github/workflows/deploy.yml`) on `main` branch pushes.
* **Termux Support**: Can run 24/7 on an Android home server.

---

## 📜 License
ISC License. Part of the Tukuk ecosystem (`tukuk.org`).
