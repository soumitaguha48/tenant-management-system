import { describe, it, expect } from 'vitest';
import * as tenantSchema from '../../apps/server/src/db/schema/tenant';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('API key security (T012)', () => {
  it('api_key table has expected columns', () => {
    expect(tenantSchema.apiKey).toBeDefined();
  // check that keyHash column exists in the table definition object
  const cols = (tenantSchema.apiKey as any).columns || (tenantSchema.apiKey as any)[Symbol.for('drizzle:Columns')];
  const hasKeyHash = cols && (cols.key_hash || cols.keyHash || cols['key-hash']);
  expect(Boolean(hasKeyHash)).toBe(true);
  });

  it('migration contains api_key creation and indexes', () => {
    const migrationsPath = join(__dirname, '..', '..', 'apps', 'server', 'src', 'db', 'migrations', '0001_create_core_tables.sql');
    const sql = readFileSync(migrationsPath, 'utf8');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS api_key');
    expect(sql).toContain('CREATE INDEX IF NOT EXISTS api_key_org_idx');
  });
});
