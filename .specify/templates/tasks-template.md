# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- **Web app**: `backend/src/`, `frontend/src/`
- **Mobile**: `api/src/`, `ios/src/` or `android/src/`
- Paths shown below assume single project - adjust based on plan.md structure

## Phase 3.1: Setup
- [ ] T001 Create project structure per implementation plan
- [ ] T002 Initialize TypeScript project with Next.js, React, and core dependencies
- [ ] T003 [P] Configure ESLint, Prettier, and security linting rules
- [ ] T004 [P] Setup Zod validation schemas for data types
- [ ] T005 [P] Configure better-auth for authentication

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T006 [P] Security test for input validation in tests/security/test_input_validation.ts
- [ ] T007 [P] Auth flow security tests in tests/security/test_auth_security.ts
- [ ] T008 [P] Contract test API endpoints in tests/contract/test_api_contracts.ts
- [ ] T009 [P] Integration test user flows in tests/integration/test_user_flows.ts
- [ ] T010 [P] Database security tests in tests/security/test_db_security.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T011 [P] Zod validation schemas in src/lib/validation.ts
- [ ] T012 [P] Database models with Drizzle ORM in src/lib/db/schema.ts
- [ ] T013 [P] Authentication service with better-auth in src/lib/auth.ts
- [ ] T014 API route handlers with validation in src/app/api/
- [ ] T015 React components with TypeScript in src/components/
- [ ] T016 Input sanitization and validation middleware
- [ ] T017 Error handling and structured logging

## Phase 3.4: Integration
- [ ] T018 Database connection with Drizzle ORM and PostgreSQL
- [ ] T019 Authentication middleware integration
- [ ] T020 Security headers and CORS configuration
- [ ] T021 Request/response logging and monitoring
- [ ] T022 Rate limiting and abuse prevention

## Phase 3.5: Polish
- [ ] T023 [P] Unit tests for validation logic in tests/unit/test_validation.ts
- [ ] T024 [P] Security audit and penetration testing
- [ ] T025 Performance optimization and monitoring (<200ms targets)
- [ ] T026 [P] Update documentation and API specs
- [ ] T027 Code review for security compliance
- [ ] T028 Final integration testing and deployment readiness

## Dependencies
- Setup (T001-T005) before all other phases
- Tests (T006-T010) before implementation (T011-T017)
- Core implementation (T011-T017) before integration (T018-T022)
- Integration (T018-T022) before polish (T023-T028)
- Security validation mandatory throughout all phases
- T008 blocks T009, T015
- T016 blocks T018
- Implementation before polish (T019-T023)

## Parallel Example
```
# Launch T004-T007 together:
Task: "Contract test POST /api/users in tests/contract/test_users_post.py"
Task: "Contract test GET /api/users/{id} in tests/contract/test_users_get.py"
Task: "Integration test registration in tests/integration/test_registration.py"
Task: "Integration test auth in tests/integration/test_auth.py"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Avoid: vague tasks, same file conflicts

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - Each contract file → contract test task [P]
   - Each endpoint → implementation task
   
2. **From Data Model**:
   - Each entity → model creation task [P]
   - Relationships → service layer tasks
   
3. **From User Stories**:
   - Each story → integration test [P]
   - Quickstart scenarios → validation tasks

4. **Ordering**:
   - Setup → Tests → Models → Services → Endpoints → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [ ] All contracts have corresponding tests
- [ ] All entities have model tasks
- [ ] All tests come before implementation
- [ ] Parallel tasks truly independent
- [ ] Each task specifies exact file path
- [ ] No task modifies same file as another [P] task