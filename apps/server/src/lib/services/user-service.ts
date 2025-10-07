import { db } from '@/db';
import { organizationMember, organization } from '@/db/schema/tenant';
import { user } from '@/db/schema/auth';
import { eq } from 'drizzle-orm';

export const userService = {
  async listByOrganization(orgId: string) {
    // join organization_member with user
    const members = await db
      .select({ m: organizationMember, u: user })
      .from(organizationMember)
      .leftJoin(user, eq(organizationMember.userId, user.id))
      .where(eq(organizationMember.organizationId, orgId));
    return members;
  },

  async inviteToOrganization(orgId: string, email: string, role: string) {
    // In MVP, create a user stub and organization_member record
    const id = email; // using email as user id (matches existing user schema expects text id)
  await db.insert(user).values({ id, name: email.split('@')[0], email, emailVerified: false, image: '', createdAt: new Date(), updatedAt: new Date() } as any).onConflictDoNothing();
    const res = await db.insert(organizationMember).values({ organizationId: orgId, userId: id, role, isActive: true, joinedAt: new Date(), createdAt: new Date(), updatedAt: new Date() }).returning();
    return res;
  },
};
