import { pgTable, text, timestamp, boolean, serial, uuid, index } from "drizzle-orm/pg-core";
import { user } from "./auth";

// Organizations (tenants)
export const organization = pgTable("organization", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(), // URL-friendly identifier
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  createdById: text("created_by_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
}, (table) => ({
  slugIdx: index("organization_slug_idx").on(table.slug),
  activeIdx: index("organization_active_idx").on(table.isActive),
}));

// User organization memberships with roles
export const organizationMember = pgTable("organization_member", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("user"), // "super_admin", "admin", "user"
  isActive: boolean("is_active").notNull().default(true),
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  orgUserIdx: index("org_member_org_user_idx").on(table.organizationId, table.userId),
  roleIdx: index("org_member_role_idx").on(table.role),
}));

// API Keys for organizations
export const apiKey = pgTable("api_key", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  keyHash: text("key_hash").notNull().unique(), // Hashed API key
  lastFour: text("last_four").notNull(), // Last 4 characters for display
  isActive: boolean("is_active").notNull().default(true),
  expiresAt: timestamp("expires_at"), // Optional expiration
  lastUsedAt: timestamp("last_used_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  createdById: text("created_by_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
}, (table) => ({
  orgIdx: index("api_key_org_idx").on(table.organizationId),
  activeIdx: index("api_key_active_idx").on(table.isActive),
  hashIdx: index("api_key_hash_idx").on(table.keyHash),
}));

// API Key usage logs for audit
export const apiKeyUsage = pgTable("api_key_usage", {
  id: uuid("id").defaultRandom().primaryKey(),
  apiKeyId: uuid("api_key_id")
    .notNull()
    .references(() => apiKey.id, { onDelete: "cascade" }),
  endpoint: text("endpoint").notNull(),
  method: text("method").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  responseStatus: text("response_status"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
}, (table) => ({
  keyIdx: index("api_key_usage_key_idx").on(table.apiKeyId),
  timestampIdx: index("api_key_usage_timestamp_idx").on(table.timestamp),
}));

// NDA documents
export const ndaDocument = pgTable("nda_document", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  originalFileName: text("original_file_name").notNull(),
  fileSize: text("file_size").notNull(),
  mimeType: text("mime_type").notNull(),
  fileHash: text("file_hash").notNull(), // SHA-256 hash for integrity
  storageUrl: text("storage_url").notNull(), // File storage location
  isActive: boolean("is_active").notNull().default(true),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
  uploadedById: text("uploaded_by_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
}, (table) => ({
  orgIdx: index("nda_document_org_idx").on(table.organizationId),
  hashIdx: index("nda_document_hash_idx").on(table.fileHash),
  activeIdx: index("nda_document_active_idx").on(table.isActive),
}));

// Audit logs for security tracking
export const auditLog = pgTable("audit_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id")
    .references(() => organization.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .references(() => user.id, { onDelete: "set null" }),
  action: text("action").notNull(), // "create", "update", "delete", "login", etc.
  entityType: text("entity_type").notNull(), // "user", "api_key", "nda_document", etc.
  entityId: text("entity_id"), // ID of the affected entity
  details: text("details"), // JSON string with additional details
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
}, (table) => ({
  orgIdx: index("audit_log_org_idx").on(table.organizationId),
  userIdx: index("audit_log_user_idx").on(table.userId),
  timestampIdx: index("audit_log_timestamp_idx").on(table.timestamp),
  actionIdx: index("audit_log_action_idx").on(table.action),
}));