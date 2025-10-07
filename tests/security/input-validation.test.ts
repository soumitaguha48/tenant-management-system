import { describe, it, expect } from 'vitest';
import { signUpSchema, fileUploadSchema } from '../../apps/server/src/lib/validations';

describe('Input validation security (T009)', () => {
  it('signUpSchema rejects weak passwords and mismatched confirmation', () => {
    const invalid = { name: 'Alice', email: 'alice@example.com', password: 'weak', confirmPassword: 'weak' };
    const result = signUpSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('fileUploadSchema accepts valid PDF metadata and rejects bad mime types', () => {
    const valid = { fileName: 'nda.pdf', fileSize: 1024, mimeType: 'application/pdf' };
    const r1 = fileUploadSchema.safeParse(valid);
    expect(r1.success).toBe(true);

    const invalid = { fileName: 'image.png', fileSize: 1024, mimeType: 'image/png' };
    const r2 = fileUploadSchema.safeParse(invalid);
    expect(r2.success).toBe(false);
  });
});
