import { describe, it, expect } from 'vitest';
import { fileUploadSchema } from '../../apps/server/src/lib/validations';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('File upload security (T010)', () => {
  it('rejects files larger than 10MB', () => {
    const large = { fileName: 'big.pdf', fileSize: 11 * 1024 * 1024, mimeType: 'application/pdf' };
    const res = fileUploadSchema.safeParse(large);
    expect(res.success).toBe(false);
  });

  it('migration contains nda_document creation', () => {
    const migrationsPath = join(__dirname, '..', '..', 'apps', 'server', 'src', 'db', 'migrations', '0001_create_core_tables.sql');
    const sql = readFileSync(migrationsPath, 'utf8');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS nda_document');
  });
});
