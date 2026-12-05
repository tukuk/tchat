# 💬 T Chat Messenger (`tchat.tukuk.org`)

**T Chat** is a lightweight, high-performance real-time messaging application designed for fast, reliable communication across any network condition — from high-speed fiber to ultra-low-bandwidth 2G connections. 

It runs as a standalone web application, a Progressive Web App (PWA), and powers the official Android companion app (`org.tukuk.chat`).

---

## 🌟 Key Features

* **Real-Time Messaging:** One-to-one direct messages (DMs), group chats, and open public rooms with instant delivery via Server-Sent Events (SSE) / WebSocket.
* **Rich Media Sharing:** Send images, videos, audio/voice notes, and documents with client-side compression.
* **Interactive Messages:** Reply to messages, add reactions, edit/delete messages, and real-time typing indicators / read receipts.
* **Voice & Video Calls:** Built-in WebRTC peer-to-peer calling capabilities.
* **2G Data-Saver Mode:** Optimized for low-bandwidth networks and flaky connections.
* **Multi-Platform Access:** Accessible via modern web browsers, installable as a PWA, or via the official Android APK companion app.
* **Secure Local Session:** Scrypt password hashing, bearer-token session management, and self-contained JSON data storage (`data/chat.json`).

---

## 🚀 Quick Start (Local Development)

### Prerequisites
* [Node.js](https://nodejs.org/) (v18+ recommended)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm start
```
* Access the app in your browser at: `http://localhost:3000`

### 3. Run Tests
```bash
npm test
```

---

## 📂 Project Structure

```text
tchat/
├── index.js             # Main Express server entry point
├── src/
│   └── chat.js          # Core T Chat backend logic, routes, and auth
├── public/
│   └── index.html       # T Chat frontend SPA client
├── data/
│   └── chat.json        # Persistent user and message store (auto-created)
├── chat-media/          # Uploaded media attachments storage
├── apk/                 # Android WebView wrapper & build scripts
├── package.json         # Project dependencies and scripts
└── README.md            # This documentation
```

---

## 🌐 Deployment (`tchat.tukuk.org`)

T Chat runs independently on its dedicated subdomain (`tchat.tukuk.org`). 

To deploy on a production server:
1. Clone or copy the repository to your server.
2. Install production dependencies: `npm install --production`
3. Configure environment variables (PORT, HOST, etc.) if necessary.
4. Set up a process manager (such as PM2 or systemd) to run `npm start`.
5. Route your subdomain `tchat.tukuk.org` to the application port (default `3000`).

---

## 📱 Android App (`org.tukuk.chat`)

T Chat includes an Android WebView wrapper (`apk/`) that wraps `https://tchat.tukuk.org` into a native Android application package (`.apk` / `.aab`) with support for camera, microphone, and notification permissions.

---

## 📜 License

ISC License. Part of the Tukuk ecosystem (`tukuk.org`).
