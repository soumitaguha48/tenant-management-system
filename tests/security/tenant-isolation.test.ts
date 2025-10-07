import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import * as tenantSchema from '../../apps/server/src/db/schema/tenant';

describe('Tenant isolation security (T011)', () => {
  it('RLS migration enables row level security on tenant-scoped tables', () => {
    const migrationsPath = join(__dirname, '..', '..', 'apps', 'server', 'src', 'db', 'migrations', '0002_enable_rls.sql');
    const sql = readFileSync(migrationsPath, 'utf8');
    expect(sql).toContain('ENABLE ROW LEVEL SECURITY');
  });

  it('organization table exists in schema exports', () => {
    expect(tenantSchema.organization).toBeDefined();
    // Drizzle table objects may store the table name in a symbol. Try common fallbacks.
    const table = tenantSchema.organization as any;
    const drizzleName = table?.[Symbol.for('drizzle:Name')] || table?.name || String(table);
    expect(String(drizzleName)).toContain('organization');
  });
});
