// utils/rateLimiter.js
// Optional Upstash-backed rate limiter with in-memory fallback.

const WINDOW_SECONDS = Number(process.env.RATE_LIMIT_WINDOW_SECONDS || 60);
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_MAX || 30);

const useUpstash = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
);

async function checkRateLimitUpstash(key, max, windowSeconds) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return true;

  try {
    // INCR the key
    await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ cmd: ['incr', key] })
    });

    // set expire only if not set (SETEX semantics via EXPIRE)
    await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ cmd: ['expire', key, windowSeconds] })
    });

    // get current value
    const r = await fetch(url + '/' + encodeURIComponent(key), {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` }
    });
    const j = await r.json();
    const val = Number(j.result);
    return Number.isNaN(val) ? true : val <= max;
  } catch (e) {
    console.error('Upstash rate limit error', e);
    return true;
  }
}

// in-memory fallback
global.__rl = global.__rl || new Map();
function checkRateLimitMemory(key, max, windowSeconds) {
  const now = Date.now();
  const entry = global.__rl.get(key) || { count: 0, start: now };
  if (now - entry.start > windowSeconds * 1000) {
    entry.count = 1;
    entry.start = now;
    global.__rl.set(key, entry);
    return true;
  }
  if (entry.count >= max) return false;
  entry.count++;
  global.__rl.set(key, entry);
  return true;
}

// Opciones: { prefix, max, windowSeconds } para límites distintos por ruta
// (p. ej. el formulario de contacto es más estricto que el resto).
export default async function checkRateLimit(req, options = {}) {
  const { prefix = 'rl', max = MAX_REQUESTS, windowSeconds = WINDOW_SECONDS } = options;
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'local')
    .toString()
    .split(',')[0]
    .trim();
  const key = `${prefix}:${ip}`;
  if (useUpstash) return await checkRateLimitUpstash(key, max, windowSeconds);
  return checkRateLimitMemory(key, max, windowSeconds);
}
