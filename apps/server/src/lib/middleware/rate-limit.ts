const windowMs = 60 * 1000; // 1 minute
const maxRequests = 100;
const store: Record<string, { ts: number; count: number }> = {};

export function rateLimit(key: string) {
  const now = Date.now();
  const entry = store[key];
  if (!entry || now - entry.ts > windowMs) {
    store[key] = { ts: now, count: 1 };
    return { ok: true };
  }
  if (entry.count >= maxRequests) return { ok: false, retryAfter: Math.ceil((windowMs - (now - entry.ts)) / 1000) };
  entry.count += 1;
  return { ok: true };
}
