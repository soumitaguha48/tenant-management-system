import { vi, describe, it, expect, beforeEach } from 'vitest';

// Mock the auth module used by the middleware so we can control session responses
vi.mock('../../apps/server/src/lib/auth', () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
  },
}));

import { requireRole } from '../../apps/server/src/lib/middleware/auth-middleware';
import { auth } from '../../apps/server/src/lib/auth';

describe('Authentication security (T008)', () => {
  const mockedGetSession = (auth as any).api.getSession as any;

  beforeEach(() => {
    mockedGetSession.mockReset?.();
  });

  it('returns 401 when no session/user is present', async () => {
    mockedGetSession.mockResolvedValue(null);
    const res = await requireRole({ headers: {} } as any, ['admin']);
    expect(res.ok).toBe(false);
    expect(res.status).toBe(401);
  });

  it('returns 403 when user role does not meet required roles', async () => {
    mockedGetSession.mockResolvedValue({ user: { id: 'u1', role: 'user' } });
    const res = await requireRole({ headers: {} } as any, ['admin']);
    expect(res.ok).toBe(false);
    expect(res.status).toBe(403);
  });

  it('allows access when user has required role', async () => {
    mockedGetSession.mockResolvedValue({ user: { id: 'u2', role: 'admin' } });
    const res = await requireRole({ headers: {} } as any, ['admin']);
    expect(res.ok).toBe(true);
    expect((res as any).user).toBeDefined();
    expect((res as any).user.role).toBe('admin');
  });
});
