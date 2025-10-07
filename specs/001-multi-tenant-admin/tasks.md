# Tasks: Multi-tenant Admin UI with Role-based API Key Management

**Input**: Design documents from `/specs/001-multi-tenant-admin/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   ✓ Found: TypeScript 5.x, Next.js 15, React 19, better-auth, Drizzle ORM
2. Load optional design documents:
   ✓ data-model.md: 6 entities (Organization, User, API Key, NDA Document, NDA Acceptance, Audit Log)
   ✓ contracts/: 4 API contract files (auth, tenants, api-keys, nda)
   ✓ research.md: Security-first decisions, multi-tenant isolation strategy
   ✓ quickstart.md: 5 user journeys with acceptance criteria
3. Generate tasks by category:
   ✓ Setup: Next.js project, dependencies, security configuration
   ✓ Tests: Security tests, contract tests, integration tests (90%+ coverage)
   ✓ Core: Database models, authentication, API endpoints, UI components
   ✓ Integration: Multi-tenant isolation, file upload security, audit logging
   ✓ Polish: Performance optimization, security audit, documentation
4. Apply task rules:
   ✓ Tests before implementation (TDD mandatory)
   ✓ Security-critical components require comprehensive coverage
   ✓ Different files marked [P] for parallel execution
5. Task count: 42 numbered tasks (T001-T042)
6. Dependencies validated: Setup → Tests → Core → Integration → Polish
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
Next.js 15 full-stack web application structure:
- **Frontend/Backend**: `src/app/` (App Router), `src/components/`, `src/lib/`
- **Tests**: `tests/security/`, `tests/contract/`, `tests/integration/`, `tests/unit/`
- **Database**: `src/lib/db/` (Drizzle ORM schemas and migrations)

## Phase 3.1: Setup & Security Configuration
- [ ] T001 Conside the existent code and already intialized Next JS setup 
- [ ] T002 [P] Install and configure core dependencies: better-auth, Drizzle ORM, Zod, PostgreSQL client
- [ ] T003 [P] Setup ESLint with security rules, Prettier, and TypeScript strict configuration in `eslint.config.js`, `prettier.config.js`, `tsconfig.json`
- [ ] T004 [P] Configure PostgreSQL database connection and environment variables in `src/lib/db/index.ts`
- [ ] T005 [P] Setup better-auth with organization plugin configuration in `src/lib/auth.ts`
- [ ] T006 [P] Create Zod validation schemas foundation in `src/lib/validations/index.ts`
- [ ] T007 [P] Configure file upload security settings and storage directory in `src/lib/upload-security.ts`

## Phase 3.2: Security Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**

### Security Test Suite (90%+ Coverage Required)
- [ ] T008 [P] Authentication security tests in `tests/security/auth-security.test.ts` (session management, role validation, CSRF protection)
- [ ] T009 [P] Input validation security tests in `tests/security/input-validation.test.ts` (XSS prevention, injection attacks, data sanitization)
- [ ] T010 [P] File upload security tests in `tests/security/file-upload-security.test.ts` (malware detection, type validation, size limits)
- [ ] T011 [P] Multi-tenant isolation tests in `tests/security/tenant-isolation.test.ts` (RLS policies, cross-tenant access prevention)
- [ ] T012 [P] API key security tests in `tests/security/api-key-security.test.ts` (key generation, validation, scope enforcement)

### Contract Test Suite
- [ ] T013 [P] Authentication API contract tests in `tests/contract/auth-api.test.ts` (sign-in, sign-up, sign-out, session endpoints)
- [ ] T014 [P] Tenants API contract tests in `tests/contract/tenants-api.test.ts` (CRUD operations, SuperAdmin access control)
- [ ] T015 [P] API Keys contract tests in `tests/contract/api-keys.test.ts` (key management, validation, regeneration)
- [ ] T016 [P] NDA API contract tests in `tests/contract/nda-api.test.ts` (document upload, acceptance workflow)

### Integration Test Suite
- [ ] T017 [P] SuperAdmin tenant management integration tests in `tests/integration/superadmin-journey.test.ts`
- [ ] T018 [P] Tenant Admin user management integration tests in `tests/integration/admin-journey.test.ts`
- [ ] T019 [P] User API key management integration tests in `tests/integration/user-journey.test.ts`
- [ ] T020 [P] NDA document management integration tests in `tests/integration/nda-journey.test.ts`
- [ ] T021 [P] Cross-role security validation tests in `tests/integration/security-validation.test.ts`

## Phase 3.3: Database & Core Security (ONLY after tests are failing)

### Database Models with Multi-tenant Isolation
- [ ] T022 [P] Organization/Tenant schema with RLS policies in `src/lib/db/schema/organizations.ts`
- [ ] T023 [P] User schema with role-based constraints in `src/lib/db/schema/users.ts`
- [ ] T024 [P] API Key schema with security hashing in `src/lib/db/schema/api-keys.ts`
- [ ] T025 [P] NDA Document schema with file metadata in `src/lib/db/schema/nda-documents.ts`
- [ ] T026 [P] NDA Acceptance schema with audit trail in `src/lib/db/schema/nda-acceptances.ts`
- [ ] T027 [P] Audit Log schema for security monitoring in `src/lib/db/schema/audit-logs.ts`

### Authentication & Authorization Core
- [ ] T028 better-auth configuration with organization plugin and session management in `src/lib/auth.ts`
- [ ] T029 Role-based middleware for route protection in `src/lib/middleware/auth-middleware.ts`
- [ ] T030 [P] Zod validation schemas for all entities in `src/lib/validations/schemas.ts`

## Phase 3.4: API Implementation & Security Integration

### Authentication API Routes
- [ ] T031 Authentication API routes in `src/app/api/auth/[...all]/route.ts` (better-auth integration)
- [ ] T032 Session validation and role checking utilities in `src/lib/session-utils.ts`

### Tenant Management APIs (SuperAdmin only)
- [ ] T033 Tenant CRUD API routes in `src/app/api/tenants/route.ts` and `src/app/api/tenants/[id]/route.ts`
- [ ] T034 Tenant service layer with RLS enforcement in `src/lib/services/tenant-service.ts`

### User Management APIs (Admin scoped)
- [ ] T035 User management API routes in `src/app/api/users/route.ts` (tenant-scoped operations)

### API Key Management APIs
- [ ] T036 API key CRUD operations in `src/app/api/api-keys/route.ts` and `src/app/api/api-keys/[id]/route.ts`
- [ ] T037 API key validation and rate limiting in `src/lib/services/api-key-service.ts`

### NDA Document Management APIs
- [ ] T038 NDA document upload API with security validation in `src/app/api/nda/documents/route.ts`
- [ ] T039 NDA acceptance workflow API in `src/app/api/nda/accept/[documentId]/route.ts`

## Phase 3.5: Frontend Components & Security UI

### Role-based Navigation & Layout
- [ ] T040 Role-based navigation component with tenant context in `src/components/navigation/role-based-nav.tsx`
- [ ] T041 Dashboard layouts for SuperAdmin, Admin, User roles in `src/app/(dashboard)/` directory structure

## Phase 3.6: Integration & Security Hardening
- [ ] T042 Multi-tenant row-level security (RLS) policies implementation and testing
- [ ] T043 File upload security with virus scanning integration in `src/lib/upload-security.ts`
- [ ] T044 Audit logging middleware for security monitoring in `src/lib/middleware/audit-middleware.ts`
- [ ] T045 Rate limiting and abuse prevention in `src/lib/middleware/rate-limit.ts`
- [ ] T046 CORS and security headers configuration in `middleware.ts`

## Phase 3.7: Performance & Final Security Validation
- [ ] T047 [P] Unit tests for business logic in `tests/unit/` (validation, utilities, services)
- [ ] T048 [P] Performance optimization: database indexing, query optimization, caching strategy
- [ ] T049 [P] Security audit: penetration testing simulation, vulnerability scanning
- [ ] T050 [P] Documentation updates: API documentation, security guidelines, deployment guide
- [ ] T051 End-to-end quickstart validation: execute all 5 user journeys from `quickstart.md`
- [ ] T052 Production readiness checklist: HTTPS setup, environment security, monitoring configuration

## Dependencies & Execution Order

### Sequential Dependencies (Cannot be parallelized)
```
Setup (T001-T007) → Security Tests (T008-T021) → Database Core (T022-T030) → 
API Implementation (T031-T039) → Frontend (T040-T041) → Integration (T042-T046) → 
Final Validation (T047-T052)
```

### Critical Path (Must complete before moving to next phase)
1. **T001-T007**: Foundation setup
2. **T008-T021**: All security and contract tests (MUST FAIL initially)
3. **T028**: Authentication core (blocks all API work)
4. **T022-T027**: Database schemas (required for API implementation)
5. **T042**: RLS policies (critical for tenant isolation)
6. **T051**: Quickstart validation (final acceptance gate)

## Parallel Execution Examples

### Phase 1 - Setup Parallelization
```bash
# Can run simultaneously (different files/configurations)
Task: "Install and configure core dependencies: better-auth, Drizzle ORM, Zod, PostgreSQL client"
Task: "Setup ESLint with security rules, Prettier, and TypeScript strict configuration"
Task: "Configure PostgreSQL database connection and environment variables"
Task: "Create Zod validation schemas foundation"
```

### Phase 2 - Security Test Parallelization
```bash
# All security tests can run in parallel (independent test files)
Task: "Authentication security tests in tests/security/auth-security.test.ts"
Task: "Input validation security tests in tests/security/input-validation.test.ts"
Task: "File upload security tests in tests/security/file-upload-security.test.ts"
Task: "Multi-tenant isolation tests in tests/security/tenant-isolation.test.ts"
Task: "API key security tests in tests/security/api-key-security.test.ts"
```

### Phase 3 - Database Schema Parallelization
```bash
# Database schemas can be created in parallel (separate files)
Task: "Organization/Tenant schema with RLS policies"
Task: "User schema with role-based constraints"
Task: "API Key schema with security hashing"
Task: "NDA Document schema with file metadata"
Task: "NDA Acceptance schema with audit trail"
Task: "Audit Log schema for security monitoring"
```

## Validation Checklist
*Verified before task completion*

### Security Requirements Met
- [ ] All authentication flows use better-auth with organization plugin
- [ ] Input validation uses Zod schemas at all boundaries
- [ ] Database operations use Drizzle ORM with parameterized queries
- [ ] File uploads have comprehensive security validation
- [ ] Multi-tenant isolation enforced at database level (RLS)
- [ ] API keys use secure generation and validation
- [ ] Audit logging captures all security-relevant events

### Test Coverage Requirements
- [ ] Security-critical components: 90%+ test coverage
- [ ] General application code: 70%+ test coverage
- [ ] All API contracts have corresponding tests
- [ ] All entities have model creation tests
- [ ] All user journeys have integration tests

### Constitutional Compliance
- [ ] Security First: Comprehensive security measures implemented
- [ ] Modern Dependencies: Latest stable versions used with compatibility verified
- [ ] Test-First Development: TDD approach followed with tests before implementation
- [ ] Type Safety: TypeScript strict mode with Zod validation throughout
- [ ] Observability: Audit logging and error tracking implemented

### Performance Targets
- [ ] API response times: <200ms for 95th percentile
- [ ] Page load times: <2s for initial render
- [ ] Concurrent user support: 1000+ users validated
- [ ] File upload handling: 10MB limit with efficient processing

## Notes for Implementation

### MVP Focus Areas
- **Core Security**: Authentication, authorization, input validation, tenant isolation
- **Essential Features**: User management, API key operations, NDA workflow
- **Security Monitoring**: Comprehensive audit logging, rate limiting, attack prevention

### Deferred to Post-MVP
- **Disaster Recovery**: Automated backup systems, failover procedures
- **Advanced Analytics**: Detailed usage analytics, advanced reporting
- **Bulk Operations**: Mass user import, bulk API key management
- **External Integrations**: SSO providers, third-party monitoring services

### Security Implementation Notes
- All passwords hashed using bcrypt (handled by better-auth)
- API keys use cryptographically secure random generation
- File uploads scanned for malware before storage
- Database queries use parameterized statements via Drizzle ORM
- Session tokens are httpOnly, secure, and have proper expiration
- All security events logged with sufficient detail for forensics

This task breakdown ensures comprehensive coverage of all security requirements while maintaining the MVP focus specified in the implementation plan.