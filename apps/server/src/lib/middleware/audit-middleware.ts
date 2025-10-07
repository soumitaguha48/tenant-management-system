import { db } from '@/db';
import { auditLog } from '@/db/schema/tenant';

export async function logAuditEvent(event: {
  organizationId?: string | null;
  userId?: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
}) {
  try {
    await db.insert(auditLog).values({
      organizationId: event.organizationId ?? null,
      userId: event.userId ?? null,
      action: event.action,
      entityType: event.entityType ?? null,
      entityId: event.entityId ?? null,
      details: event.details ? JSON.stringify(event.details) : null,
      ipAddress: event.ipAddress ?? null,
      userAgent: event.userAgent ?? null,
      timestamp: new Date(),
    } as any).returning();
  } catch (err) {
    console.error('Failed to log audit event', err);
  }
}
