import { auth } from './auth';

export async function getSessionFromHeaders(headers: Headers) {
  // better-auth returns different shapes; normalize here
  const res = (await auth.api.getSession({ headers })) as any;
  const session = res?.session ?? res?.data ?? res;
  const user = session?.user ?? session?.user ?? session?.data?.user ?? null;
  const organizationId = (user && (user as any).organizationId) || null;
  return { session, user, organizationId };
}
