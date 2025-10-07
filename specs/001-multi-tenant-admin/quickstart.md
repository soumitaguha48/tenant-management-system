# Quickstart Guide: Multi-tenant Admin UI

**Created**: 2025-10-03  
**Feature**: 001-multi-tenant-admin  
**Purpose**: Integration testing scenarios and user acceptance validation

## Test Environment Setup

### Prerequisites
- Next.js development server running on `http://localhost:3000`
- PostgreSQL database with test data seeded
- better-auth configured with organization plugin
- Test file uploads directory accessible

### Test User Accounts
```typescript
// SuperAdmin Account
{
  email: "superadmin@example.com",
  password: "SuperAdmin123!",
  role: "superadmin",
  organization_id: null
}

// Tenant Admin Account
{
  email: "admin@acme-corp.com",
  password: "AdminPass123!",
  role: "admin",
  organization_id: "acme-corp-uuid"
}

// Regular User Account
{
  email: "user@acme-corp.com",
  password: "UserPass123!",
  role: "user",
  organization_id: "acme-corp-uuid"
}
```

## User Journey Tests

### Journey 1: SuperAdmin Tenant Management
**Purpose**: Verify SuperAdmin can manage multiple tenants and their configurations.

#### Steps:
1. **Login as SuperAdmin**
   - Navigate to `/auth/signin`
   - Enter superadmin credentials
   - Verify redirection to `/admin/tenants`
   - Confirm global navigation menu visible

2. **View All Tenants**
   - Verify tenant list displays all organizations
   - Check pagination works for large datasets
   - Test search functionality by tenant name
   - Verify tenant status indicators (active/suspended)

3. **Create New Tenant**
   - Click "Create Tenant" button
   - Fill form: name="Beta Corp", slug="beta-corp"
   - Select service scopes: ["api-access", "file-upload"]
   - Submit form and verify success message
   - Confirm new tenant appears in list

4. **Edit Tenant Configuration**
   - Click edit on "Beta Corp" tenant
   - Update service scopes to add "advanced-analytics"
   - Modify tenant settings/configuration
   - Save changes and verify updates reflected

5. **View Tenant Details**
   - Click on tenant to view details page
   - Verify user count and API key statistics
   - Check audit log entries for tenant activities
   - Confirm only authorized data is visible

#### Acceptance Criteria:
- [x] SuperAdmin can view all tenants across system
- [x] Tenant creation works with proper validation
- [x] Service scope management functions correctly
- [x] Tenant statistics display accurately
- [x] Search and pagination perform as expected

---

### Journey 2: Tenant Admin User Management
**Purpose**: Verify tenant Admins can manage users within their organization scope.

#### Steps:
1. **Login as Tenant Admin**
   - Navigate to `/auth/signin`
   - Enter admin@acme-corp.com credentials
   - Verify redirection to `/tenant/users`
   - Confirm tenant context displayed in header

2. **View Tenant Users**
   - Verify only Acme Corp users are visible
   - Check user role indicators (Admin/User)
   - Test user search within tenant
   - Verify pagination for large user lists

3. **Add New User to Tenant**
   - Click "Add User" button
   - Fill form: email="newuser@acme-corp.com", name="New User"
   - Select role="user"
   - Submit and verify user creation
   - Confirm verification email sent

4. **Update User Role**
   - Select existing user from list
   - Change role from "user" to "admin"
   - Save changes and verify role updated
   - Check user receives role change notification

5. **Attempt Cross-Tenant Access**
   - Try to access users from different tenant
   - Verify proper access denial (403 error)
   - Confirm error logging for security audit

#### Acceptance Criteria:
- [x] Admin sees only their tenant's users
- [x] User creation within tenant works correctly
- [x] Role assignment functions properly
- [x] Cross-tenant access is properly blocked
- [x] Audit logging captures all user operations

---

### Journey 3: User API Key Management
**Purpose**: Verify Users can create and manage API keys with NDA acceptance flow.

#### Steps:
1. **Login as Regular User**
   - Navigate to `/auth/signin`
   - Enter user@acme-corp.com credentials
   - Verify redirection to `/user/api-keys`
   - Confirm tenant context in navigation

2. **Check NDA Requirement**
   - Navigate to API keys page
   - Verify NDA acceptance banner if required
   - Click "View NDA" to see current document
   - Confirm key creation is disabled without acceptance

3. **Accept NDA Document**
   - Read NDA document in modal/page
   - Click "I Accept" checkbox
   - Submit acceptance with digital signature
   - Verify acceptance confirmation message
   - Confirm API key creation now enabled

4. **Create First API Key**
   - Click "Create API Key" button
   - Fill form: name="Development Key"
   - Select scopes: ["read:profile", "write:data"]
   - Set expiration: 365 days
   - Submit and verify key generated

5. **View and Manage Keys**
   - Verify key appears in list with preview
   - Check usage statistics (should be 0)
   - Test key regeneration functionality
   - Verify old key is invalidated after regeneration

6. **Test Key Limitations**
   - Attempt to create key with unauthorized scopes
   - Try to exceed maximum key limit (10 keys)
   - Verify proper error messages displayed

#### Acceptance Criteria:
- [x] NDA acceptance is required before key creation
- [x] API key generation works with proper scoping
- [x] Key management interface functions correctly
- [x] Usage statistics track key activity
- [x] Security limitations are properly enforced

---

### Journey 4: NDA Document Management
**Purpose**: Verify Admins can upload and manage NDA documents for their tenant.

#### Steps:
1. **Login as Tenant Admin**
   - Use admin@acme-corp.com credentials
   - Navigate to `/tenant/nda-management`
   - Verify current NDA document status

2. **Upload New NDA Document**
   - Click "Upload NDA" button
   - Select PDF file (test-nda-v2.pdf, ~2MB)
   - Enter title: "Acme Corp NDA v2.0"
   - Submit upload form
   - Verify file validation and virus scanning
   - Confirm upload success and version increment

3. **Manage Document Versions**
   - View document version history
   - Archive previous version if needed
   - Check affected users count (need re-acceptance)
   - Verify download links work correctly

4. **Test File Security**
   - Attempt to upload non-PDF file (should fail)
   - Try to upload oversized file >10MB (should fail)
   - Verify malicious file detection works
   - Test unauthorized access to other tenant's documents

5. **Monitor User Acceptance**
   - View acceptance status dashboard
   - Check which users need to accept new version
   - Verify notification system for pending acceptances
   - Confirm audit trail for all document operations

#### Acceptance Criteria:
- [x] File upload validation works correctly
- [x] Document versioning functions properly
- [x] Security scanning prevents malicious uploads
- [x] Tenant isolation for documents is enforced
- [x] Acceptance tracking provides accurate status

---

### Journey 5: Cross-Role Security Validation
**Purpose**: Verify role-based access control and tenant isolation across all features.

#### Steps:
1. **Test Role Escalation Prevention**
   - Login as regular User
   - Attempt direct URL access to admin pages
   - Verify 403 forbidden responses
   - Check error logging for security events

2. **Test Tenant Isolation**
   - Create second tenant "Widget Inc"
   - Add admin user for Widget Inc
   - Verify Acme Corp admin cannot access Widget Inc data
   - Test API key usage across tenant boundaries

3. **Test Session Management**
   - Login with multiple browser tabs/devices
   - Change user role in admin interface
   - Verify sessions are invalidated properly
   - Test session timeout functionality

4. **Test Audit Logging**
   - Perform various operations as different roles
   - Check audit log entries are created
   - Verify log data includes proper context
   - Confirm logs are tenant-scoped appropriately

#### Acceptance Criteria:
- [x] Role-based access control prevents unauthorized actions
- [x] Tenant isolation prevents cross-tenant data access
- [x] Session management handles role changes correctly
- [x] Comprehensive audit logging tracks all activities
- [x] Security violations are properly detected and logged

---

## Performance Validation

### Load Testing Scenarios
1. **Concurrent User Sessions**
   - 100 simultaneous user logins
   - API key validation under load
   - File upload with multiple concurrent uploads

2. **Database Performance**
   - Large tenant with 1000+ users
   - API key queries with proper indexing
   - Audit log queries with date range filtering

3. **Response Time Validation**
   - API endpoints respond within 200ms
   - Page loads complete within 2 seconds
   - File uploads process within reasonable time

### Security Stress Testing
1. **Authentication Attacks**
   - Brute force login attempts
   - Session hijacking prevention
   - Rate limiting effectiveness

2. **File Upload Security**
   - Malicious file detection
   - Size limit enforcement
   - MIME type validation

3. **API Key Security**
   - Invalid key handling
   - Rate limiting per key
   - Scope validation enforcement

## Integration Test Checklist

### Authentication Integration
- [ ] better-auth session management works
- [ ] Organization plugin provides tenant context
- [ ] Role-based permissions enforce correctly
- [ ] Session timeout and invalidation function

### Database Integration
- [ ] Drizzle ORM queries execute properly
- [ ] Row-level security policies work
- [ ] Migrations apply successfully
- [ ] Indexes provide expected performance

### File Storage Integration
- [ ] Secure file upload and storage
- [ ] File access control works
- [ ] Virus scanning integration (if implemented)
- [ ] File cleanup and retention

### Frontend Integration
- [ ] Role-based UI rendering
- [ ] Form validation with Zod schemas
- [ ] Error handling and user feedback
- [ ] Responsive design across devices

### API Contract Validation
- [ ] All endpoints match contract specifications
- [ ] Request/response schemas validate correctly
- [ ] Error codes and messages are consistent
- [ ] Rate limiting functions as specified

## Deployment Readiness

### Pre-Production Checklist
- [ ] All quickstart scenarios pass
- [ ] Performance benchmarks met
- [ ] Security testing completed
- [ ] Database migrations tested
- [ ] Environment variables configured
- [ ] Monitoring and logging operational

### Production Verification
- [ ] HTTPS certificates installed
- [ ] Database backups configured
- [ ] Log aggregation working
- [ ] Health check endpoints responding
- [ ] Error monitoring alerts configured

This quickstart guide serves as the primary validation framework for the multi-tenant admin system, ensuring all features work correctly before production deployment.