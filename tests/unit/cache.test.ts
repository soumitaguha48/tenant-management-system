import { describe, it, expect, beforeEach } from 'vitest';
import { setCache, getCache, clearCache } from '../../apps/server/src/lib/utils/cache';

describe('cache util', () => {
  beforeEach(() => clearCache());
  it('sets and gets values', () => {
    setCache('k', 'v');
    expect(getCache('k')).toBe('v');
  });
  it('expires values', async () => {
    setCache('k2', 'v2', 0);
    // TTL 0 means immediately expired
    expect(getCache('k2')).toBe(null);
  });
});
