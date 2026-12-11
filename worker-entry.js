export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. Majukan semua trafik API & WebSocket ke pelayan asal tchat.tukuk.org
    if (url.pathname.startsWith("/api/") || request.headers.get("Upgrade") === "websocket") {
      const originUrl = new URL(request.url);
      originUrl.hostname = "tchat.tukuk.org";

      try {
        const response = await fetch(originUrl.toString(), request);
        return response;
      } catch (err) {
        // Fallback jika pelayan VPS tchat.tukuk.org sedang diselenggara
        return Response.json(
          { ok: false, fallback: true, error: "Pelayan utama sedang sibuk, sila cuba sebentar lagi." },
          { status: 503 }
        );
      }
    }

    // 2. Hidangkan aset statik (HTML, JS, CSS, ikon, APK) terus dari Cloudflare Edge
    return env.ASSETS.fetch(request);
  },
};
