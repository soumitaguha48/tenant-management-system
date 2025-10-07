import { describe, it, expect } from 'vitest';
import { hashSha256 } from '../../apps/server/src/lib/utils/crypto';

describe('crypto util', () => {
  it('hashes consistently', () => {
    const h1 = hashSha256('hello');
    const h2 = hashSha256('hello');
    expect(h1).toBe(h2);
    expect(h1.length).toBeGreaterThan(10);
  });
});
