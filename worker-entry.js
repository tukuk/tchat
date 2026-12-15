const ORIGIN_HOST = 'tchat.tukuk.org';

const STATIC_EXT_RE = /\.(svg|png|jpe?g|webp|gif|ico|css|js|json|woff2?|apk|txt|webmanifest)$/i;

function corsHeaders(req) {
  const origin = req.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept, Cache-Control, X-Requested-With',
    'Access-Control-Expose-Headers': 'Content-Type, Content-Range, Accept-Ranges',
    'Vary': 'Origin',
  };
}

function buildOriginRequest(request, url) {
  const originUrl = new URL(url.toString());
  originUrl.protocol = 'https:';
  originUrl.hostname = ORIGIN_HOST;
  originUrl.port = '';

  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.set('X-Forwarded-Host', url.host);
  headers.set('X-Forwarded-Proto', url.protocol.replace(':', ''));
  headers.set('X-Tukuk-Proxy', '1');

  const init = {
    method: request.method,
    headers,
    redirect: 'manual',
  };
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = request.body;
  }
  return new Request(originUrl.toString(), init);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Handle CORS preflight cleanly
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    // Prevent proxy loop if origin ever routes back through this worker
    const isProxyLoop = request.headers.get('X-Tukuk-Proxy') === '1';

    const isApiOrWs =
      url.pathname.startsWith('/api/') ||
      url.pathname === '/health' ||
      url.pathname === '/download' ||
      request.headers.get('Upgrade') === 'websocket';

    // 1. Live API, SSE stream, WebSocket, and dynamic routes -> proxy live to tchat.tukuk.org
    if (!isProxyLoop && isApiOrWs) {
      try {
        const originReq = buildOriginRequest(request, url);
        const res = await fetch(originReq);
        if (request.headers.get('Upgrade') === 'websocket') return res;

        const outHeaders = new Headers(res.headers);
        for (const [k, v] of Object.entries(corsHeaders(request))) {
          if (!outHeaders.has(k)) outHeaders.set(k, v);
        }
        return new Response(res.body, {
          status: res.status,
          statusText: res.statusText,
          headers: outHeaders,
        });
      } catch (err) {
        return Response.json(
          { ok: false, fallback: true, error: 'Pelayan utama sedang sibuk, sila cuba sebentar lagi.' },
          { status: 503, headers: corsHeaders(request) }
        );
      }
    }

    // 2. Static assets (icons, libs, css, js, manifest) -> serve fast from Edge ASSETS, fallback to origin
    if (STATIC_EXT_RE.test(url.pathname)) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes && assetRes.status !== 404) return assetRes;
      if (!isProxyLoop) {
        try {
          return await fetch(buildOriginRequest(request, url));
        } catch { /* fall through */ }
      }
      return assetRes;
    }

    // 3. Live HTML pages (/ and app routes) -> follow tchat.tukuk.org live first, fallback to Edge ASSETS
    if (!isProxyLoop) {
      try {
        const originRes = await fetch(buildOriginRequest(request, url), {
          signal: AbortSignal.timeout(5000),
        });
        if (originRes.ok || (originRes.status >= 300 && originRes.status < 400)) {
          const outHeaders = new Headers(originRes.headers);
          outHeaders.set('X-Tukuk-Live', 'tchat.tukuk.org');
          return new Response(originRes.body, {
            status: originRes.status,
            statusText: originRes.statusText,
            headers: outHeaders,
          });
        }
      } catch {
        // Origin unreachable or timed out -> gracefully fall back to Edge ASSETS
      }
    }

    return env.ASSETS.fetch(request);
  },
};
