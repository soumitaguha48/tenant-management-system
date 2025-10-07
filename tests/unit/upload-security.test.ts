import { describe, it, expect } from 'vitest';
import { validateUploadMetadata } from '../../apps/server/src/lib/upload-security';

describe('upload security', () => {
  it('rejects invalid file types', async () => {
    const res = await validateUploadMetadata({ fileName: 'bad.exe', fileSize: 10, mimeType: 'application/x-msdownload' });
    expect(res.ok).toBe(false);
  });
  it('accepts valid pdf', async () => {
    const res = await validateUploadMetadata({ fileName: 'doc.pdf', fileSize: 1000, mimeType: 'application/pdf' });
    expect(res.ok).toBe(true);
  });
});
