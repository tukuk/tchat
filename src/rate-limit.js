'use strict';

function createRateLimiter(options) {
  const opts = options || {};
  const windowMs = Math.max(1, Number(opts.windowMs) || 60e3);
  const max = Math.max(1, Math.floor(Number(opts.max) || 1));
  const prefix = String(opts.keyPrefix || 'default');
  const buckets = new Map();
  let cleanupAt = 0;

  return function rateLimit(req, res, next) {
    const now = Date.now();
    if (now >= cleanupAt) {
      for (const [key, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(key);
      }
      cleanupAt = now + windowMs;
    }

    const ip = req.ip || (req.socket && req.socket.remoteAddress) || 'unknown';
    const key = prefix + ':' + ip;
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }

    if (bucket.count >= max) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      if (typeof res.set === 'function') res.set('Retry-After', String(retryAfter));
      else if (typeof res.setHeader === 'function') res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    bucket.count += 1;
    return next();
  };
}

module.exports = { createRateLimiter };