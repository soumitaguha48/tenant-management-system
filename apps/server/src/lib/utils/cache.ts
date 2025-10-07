const cache: Map<string, { value: any; expiresAt: number | null }> = new Map();

export function setCache(key: string, value: any, ttlSeconds?: number) {
  // Treat 0 as a valid TTL (immediate expiry). Only undefined/null means no expiry.
  const hasTtl = ttlSeconds !== undefined && ttlSeconds !== null;
  const expiresAt = hasTtl ? Date.now() + Math.max(0, ttlSeconds) * 1000 : null;
  cache.set(key, { value, expiresAt });
}

export function getCache(key: string) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (entry.expiresAt !== null && Date.now() >= entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

export function clearCache() {
  cache.clear();
}
