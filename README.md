<div align="center">

# 💬 T Chat — The Ultra-Fast Browser Messenger

<img src="public/icons/apps/chat-512.png" alt="T Chat Logo" width="120" height="120" style="border-radius:24px; box-shadow:0 12px 36px rgba(0,168,132,0.35);">

### *Real chat in the browser — no e-mail, no phone number, no app store required.*

[🌐 Live Demo](https://tchat.tukuk-mirror.workers.dev) · [📥 Download APK](https://tchat.tukuk.org/download.html) · [📖 Documentation](https://github.com/tukuk/tchat)

</div>

---

## ✨ What is T Chat?

**T Chat** is a lightweight, lightning-fast, privacy-first real-time messaging web app engineered for maximum speed, offline resilience, and zero friction. Whether you're on high-speed fibre or struggling with a 2G/GPRS connection, T Chat delivers instant communication right inside your browser.

> [!NOTE]
> Powered by **Node.js**, **WebSockets**, **Cloudflare Workers**, **Cloudflare KV & D1**, and **Progressive Web App (PWA)** technology.

---

## 🚀 Key Features

| Feature | Description |
| :--- | :--- |
| **🌍 General Rooms & DMs** | Land straight into the **General** room or tap **➕** to find friends and open 1-on-1 encrypted direct messages. |
| **🆔 Permanent Tukuk ID** | Every account gets a unique permanent number (e.g. `#100042`). Friends can always find you even if you change your display name! |
| **📎 Rich Media Sharing** | Send compressed images and videos up to 64MB with browser-side compression for instant delivery. |
| **📹 WebRTC Video & Voice Calls** | Direct peer-to-peer audio/video calls with incoming caller preview and automatic camera-to-audio fallback. |
| **🎭 Prank Mode + TukuCaller** | Parody caller-ID lookup (`TukuCaller`) with custom prank screens, direct dialer integration, and voice soundboards. |
| **📻 Sound Wave (ggwave)** | Transfer text over audio waves locally between two devices **without internet** or pairing. |
| **📥 Chat History Export** | Backup your conversations instantly into **JSON** or **Markdown** files directly from Settings. |
| **📲 Universal PWA & APK** | Install as a standalone native app on Android, iOS, Windows, Linux, macOS, and Huawei. |

---

## 📱 App Interface & Preview

<div align="center">

| **Login & Auth Screen** | **Chat Room & Messages** | **Settings & Export** |
| :---: | :---: | :---: |
| *Clean, minimal, glassmorphic UI* | *Full-screen fit-to-screen chat experience* | *Profile, wallpapers, and chat export* |
| 🔒 Password hashing via scrypt | 🌍 General & DMs | 📥 JSON / Markdown Export |

</div>

---

## 🛠️ Tech Stack & Architecture

- **Backend**: Node.js, Express, WebSockets, Cloudflare Workers / D1 / KV.
- **Frontend**: Vanilla ES6+ JavaScript, CSS3 (Glassmorphism & WhatsApp dark theme palette), Service Workers.
- **Security**: Scrypt password hashing, HMAC SHA-256 Webhook event signatures, strict Content Security Policy (CSP).

---

## 📦 Quick Start & Installation

```bash
# Clone the repository
git clone https://github.com/tukuk/tchat.git
cd tchat

# Install dependencies
npm install

# Run development server
npm run dev
```

### ☁️ Cloudflare Deployment
```bash
# Deploy to Cloudflare Workers
npm run cf:deploy
```

---

## 📜 License

Distributed under the **ISC License**. Created with ❤️ by the Tukuk Team.
