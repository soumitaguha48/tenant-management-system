import { pgTable, uuid, text, timestamp } from 'drizzle-orm/pg-core';
import { organization } from './tenant';

export const ndaAcceptance = pgTable('nda_acceptance', {
  id: uuid('id').defaultRandom().primaryKey(),
  organizationId: uuid('organization_id')
    .notNull()
    .references(() => organization.id, { onDelete: 'cascade' }),
  documentId: uuid('document_id').notNull(),
  userId: text('user_id').notNull(),
  acceptedAt: timestamp('accepted_at').notNull().defaultNow(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
});
