import { fileUploadSchema } from './validations';

export async function validateUploadMetadata(meta: { fileName: string; fileSize: number; mimeType: string }) {
  const parsed = fileUploadSchema.safeParse(meta);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.flatten() };
  }

  // TODO: integrate with malware scanning service (e.g., ClamAV or vendor API)
  // For now we return ok and mark as scanned=false
  return { ok: true, scanned: false };
}
