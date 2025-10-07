import { db } from '@/db';
import { organization } from '@/db/schema/tenant';
import { eq } from 'drizzle-orm';

export const tenantService = {
  async getById(id: string) {
    return db.select().from(organization).where(eq(organization.id, id)).limit(1);
  },
  async list() {
    const res = await db.select().from(organization);
    return res;
  },
  async create(data: { name: string; slug: string; description?: string | undefined; createdById: string }) {
    const res = await db.insert(organization).values({
      name: data.name,
      slug: data.slug,
      description: data.description,
      createdById: data.createdById,
    }).returning();
    return res;
  },
}
