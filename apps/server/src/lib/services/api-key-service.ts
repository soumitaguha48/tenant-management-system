import { db } from '@/db';
import { apiKey, apiKeyUsage } from '@/db/schema/tenant';
import { v4 as uuidv4 } from 'uuid';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';

function hashKey(raw: string) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export const apiKeyService = {
  async create(orgId: string, name: string, description?: string) {
    const raw = uuidv4().replace(/-/g, '');
    const lastFour = raw.slice(-4);
    const keyHash = hashKey(raw);
    const res = await db.insert(apiKey).values({ organizationId: orgId, name, description: description ?? '', keyHash, lastFour, isActive: true, createdAt: new Date(), updatedAt: new Date(), createdById: 'system' } as any).returning();
    return { key: raw, record: res };
  },
  async list(orgId: string) {
    return db.select().from(apiKey).where(eq(apiKey.organizationId, orgId));
  },
  async revoke(id: string) {
    return db.update(apiKey).set({ isActive: false }).where(eq(apiKey.id, id)).returning();
  }
}
