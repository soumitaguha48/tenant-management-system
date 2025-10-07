import { db } from '@/db';

/**
 * Set the PostgreSQL session variable for organization id so RLS policies can use it.
 * Uses set_config so it applies to the current session/transaction.
 */
export async function setOrganizationContext(orgId: string | null) {
  if (!orgId) return;
  try {
    // Using raw SQL to set session variable; cast to any to avoid Drizzle typing issues
    await (db as any).execute(`select set_config('myapp.organization_id', '${orgId}', true);`);
  } catch (err) {
    // swallow errors — this is a best-effort helper
    console.error('Failed to set organization context', err);
  }
}
