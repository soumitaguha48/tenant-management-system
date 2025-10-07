# Data Model: Multi-tenant Admin UI

**Created**: 2025-10-03  
**Feature**: 001-multi-tenant-admin  
**Database**: PostgreSQL with Drizzle ORM

## Entity Overview

The multi-tenant admin system manages hierarchical relationships between organizations (tenants), users, roles, API keys, and NDA documents with strict tenant isolation.

## Core Entities

### Organization (Tenant)
**Purpose**: Represents a tenant organization with its own isolated data and users.

**Attributes**:
- `id` (UUID, Primary Key): Unique tenant identifier
- `name` (String, Required): Organization display name
- `slug` (String, Unique): URL-friendly identifier for tenant
- `status` (Enum): active, suspended, deleted
- `service_scopes` (JSON): Array of accessible service types
- `settings` (JSON): Tenant-specific configuration
- `created_at` (Timestamp): Organization creation time
- `updated_at` (Timestamp): Last modification time
- `created_by` (UUID, FK): SuperAdmin who created the tenant

**Relationships**:
- One-to-many with Users (tenant members)
- One-to-many with API Keys (tenant-scoped keys)
- One-to-many with NDA Documents (tenant-specific NDAs)

**Constraints**:
- Slug must be unique across all tenants
- Name cannot be empty
- Service scopes must be valid JSON array

### User
**Purpose**: Individual users with role-based permissions within tenant context.

**Attributes**:
- `id` (UUID, Primary Key): Unique user identifier  
- `email` (String, Unique, Required): User email address
- `name` (String, Required): User display name
- `role` (Enum, Required): superadmin, admin, user
- `organization_id` (UUID, FK): Associated tenant (null for SuperAdmin)
- `avatar_url` (String): Profile image URL
- `status` (Enum): active, inactive, suspended
- `email_verified` (Boolean): Email verification status
- `last_login` (Timestamp): Most recent login time
- `created_at` (Timestamp): Account creation time
- `updated_at` (Timestamp): Last profile modification

**Relationships**:
- Many-to-one with Organization (tenant membership)
- One-to-many with API Keys (user-owned keys)
- One-to-many with NDA Acceptances (accepted documents)
- One-to-many with Audit Logs (user actions)

**Constraints**:
- Email must be unique across all tenants
- SuperAdmins have null organization_id
- Admins and Users must have valid organization_id
- Role determines access permissions

### API Key
**Purpose**: Authentication tokens for programmatic access with tenant and scope restrictions.

**Attributes**:
- `id` (UUID, Primary Key): Unique key identifier
- `key_hash` (String, Unique): Hashed API key value
- `name` (String, Required): User-defined key name
- `user_id` (UUID, FK, Required): Key owner
- `organization_id` (UUID, FK, Required): Tenant scope
- `scopes` (JSON): Array of permitted operations
- `status` (Enum): active, revoked, expired
- `last_used` (Timestamp): Most recent usage time
- `usage_count` (Integer): Number of API calls made
- `expires_at` (Timestamp): Key expiration time
- `created_at` (Timestamp): Key creation time

**Relationships**:
- Many-to-one with User (key owner)
- Many-to-one with Organization (tenant scope)
- One-to-many with API Key Usage Logs (usage tracking)

**Constraints**:
- Key hash must be unique and non-reversible
- All keys must be scoped to a specific tenant
- Expired or revoked keys cannot be used
- Scopes must be valid JSON array

### NDA Document
**Purpose**: Legal documents that users must accept before creating API keys.

**Attributes**:
- `id` (UUID, Primary Key): Unique document identifier
- `organization_id` (UUID, FK, Required): Tenant scope
- `title` (String, Required): Document title/name
- `file_path` (String, Required): Secure file storage path
- `file_name` (String, Required): Original file name
- `file_size` (Integer): File size in bytes
- `mime_type` (String): File content type
- `version` (Integer): Document version number
- `checksum` (String): File integrity hash
- `status` (Enum): active, archived, deleted
- `uploaded_by` (UUID, FK): User who uploaded document
- `created_at` (Timestamp): Upload time
- `updated_at` (Timestamp): Last modification time

**Relationships**:
- Many-to-one with Organization (tenant scope)
- Many-to-one with User (uploader)
- One-to-many with NDA Acceptances (user acceptances)

**Constraints**:
- File path must be secure and tenant-scoped
- Version numbers increment sequentially per tenant
- Only active documents can be accepted by users
- File checksum ensures integrity

### NDA Acceptance
**Purpose**: Tracks user acceptance of specific NDA document versions.

**Attributes**:
- `id` (UUID, Primary Key): Unique acceptance record
- `user_id` (UUID, FK, Required): User who accepted
- `nda_document_id` (UUID, FK, Required): Accepted document
- `accepted_at` (Timestamp, Required): Acceptance timestamp
- `ip_address` (String): User's IP address at acceptance
- `user_agent` (String): Browser/client information
- `signature_data` (JSON): Digital signature metadata

**Relationships**:
- Many-to-one with User (accepting user)
- Many-to-one with NDA Document (accepted document)

**Constraints**:
- User can accept same document version only once
- Acceptance is immutable once recorded
- IP and user agent logged for legal compliance

## Supporting Entities

### Session
**Purpose**: User authentication sessions managed by better-auth.

**Attributes** (managed by better-auth):
- `id` (String, Primary Key): Session identifier
- `user_id` (UUID, FK): Associated user
- `expires_at` (Timestamp): Session expiration
- `created_at` (Timestamp): Session creation
- Additional fields per better-auth configuration

### Audit Log
**Purpose**: Comprehensive logging of security-relevant actions.

**Attributes**:
- `id` (UUID, Primary Key): Log entry identifier
- `user_id` (UUID, FK): User who performed action
- `organization_id` (UUID, FK): Tenant context
- `action` (String, Required): Action type (login, create_key, etc.)
- `resource_type` (String): Type of resource affected
- `resource_id` (UUID): ID of affected resource
- `details` (JSON): Additional action metadata
- `ip_address` (String): User's IP address
- `user_agent` (String): Client information
- `created_at` (Timestamp): Action timestamp

**Relationships**:
- Many-to-one with User (action performer)
- Many-to-one with Organization (tenant context)

## Data Relationships Diagram

```
Organization (Tenant)
├── Users (many) - admin, user roles
├── API Keys (many) - tenant-scoped access
├── NDA Documents (many) - tenant-specific NDAs
└── Audit Logs (many) - tenant activity

User
├── API Keys (many) - user-owned keys
├── NDA Acceptances (many) - accepted documents
├── Sessions (many) - authentication sessions
└── Audit Logs (many) - user actions

SuperAdmin (special user)
├── Can access all Organizations
├── Can create/manage Organizations
├── Global audit log visibility
└── No tenant restrictions

API Key
├── Belongs to User
├── Scoped to Organization
└── Has usage tracking logs

NDA Document
├── Belongs to Organization
├── Uploaded by User (admin/superadmin)
└── Has acceptance records
```

## Tenant Isolation Strategy

### Row-Level Security (RLS)
All tenant-scoped tables implement PostgreSQL RLS policies:

```sql
-- Example RLS policy for API Keys
CREATE POLICY tenant_isolation_api_keys ON api_keys
  FOR ALL TO authenticated_role
  USING (organization_id = current_setting('app.current_tenant_id')::uuid);
```

### Access Patterns
- **SuperAdmin**: Global access to all tenants
- **Admin**: Restricted to their organization_id
- **User**: Restricted to their organization_id with limited operations
- **API Keys**: Automatically inherit tenant scope from key generation

### Data Validation Rules
- All tenant-scoped operations validate organization_id
- User role determines permitted operations within tenant
- API key scopes limit accessible resources
- File uploads are tenant-isolated in storage

## Indexing Strategy

### Performance Indexes
```sql
-- Tenant-scoped queries
CREATE INDEX idx_users_organization ON users(organization_id);
CREATE INDEX idx_api_keys_organization ON api_keys(organization_id);
CREATE INDEX idx_nda_docs_organization ON nda_documents(organization_id);

-- Authentication lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_api_keys_hash ON api_keys(key_hash);

-- Audit and monitoring
CREATE INDEX idx_audit_logs_user_created ON audit_logs(user_id, created_at);
CREATE INDEX idx_api_keys_last_used ON api_keys(last_used);
```

### Composite Indexes
- User role and tenant queries
- API key status and expiration
- Audit log filtering by action and date range

## Migration Considerations

### Initial Setup
1. Create organizations table with SuperAdmin seed data
2. Set up RLS policies for tenant isolation
3. Create initial SuperAdmin user
4. Establish audit logging triggers

### Future Extensions
- Additional user roles and permissions
- Enhanced API key scoping mechanisms
- Advanced audit reporting capabilities
- Integration with external identity providers

### Data Retention
- Audit logs: 7 years for compliance
- Deleted tenants: Soft delete with 90-day recovery
- Expired API keys: Archive after 1 year
- NDA documents: Retain indefinitely per legal requirements