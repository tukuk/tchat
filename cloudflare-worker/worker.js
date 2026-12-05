/**
 * Cloudflare Worker — Full Hybrid Routing & VPC Service Binding for T Chat
 * Routes incoming requests from cloudflare tunnel to origin / Termux backend.
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Optional: Route through VPC service binding if configured, or forward to T Chat origin/Termux
    if (env.VPC_SERVICE) {
      try {
        const response = await env.VPC_SERVICE.fetch(request);
        return response;
      } catch (err) {
        console.warn('VPC Service binding failed, falling back to direct fetch:', err.message);
      }
    }

    // Default fallback fetch to backend origin / tunnel
    return fetch(request);
  },
};
