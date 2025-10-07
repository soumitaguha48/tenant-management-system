import type { NextRequest } from 'next/server';
import { auth } from '../auth';

export async function requireRole(req: NextRequest, roles: string[] = []) {
  // better-auth may return different shapes depending on version.
  // Normalize to find the user object safely.
  const res = (await auth.api.getSession({ headers: req.headers })) as any;
  const user = res?.data?.user ?? res?.user ?? null;
  if (!user) {
    return { ok: false, status: 401, message: 'Unauthorized' };
  }

  const userRole = (user as any).role ?? 'user';
  if (roles.length > 0 && !roles.includes(userRole)) {
    return { ok: false, status: 403, message: 'Forbidden' };
  }

  return { ok: true, user, session: res };
}
