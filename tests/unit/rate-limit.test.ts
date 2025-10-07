import { describe, it, expect } from 'vitest';
import { rateLimit } from '../../apps/server/src/lib/middleware/rate-limit';

describe('rate limit', () => {
  it('allows under limit', () => {
    const r = rateLimit('test-ip');
    expect(r.ok).toBe(true);
  });
});
