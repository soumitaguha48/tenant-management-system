<!--
Sync Impact Report:
Version change: 0.0.0 → 1.0.0
Modified principles: Initial constitution creation
Added sections: Security Standards, Technology Stack Requirements, Development Workflow
Removed sections: None
Templates requiring updates:
  ✅ .specify/templates/plan-template.md (constitution check alignment)
  ✅ .specify/templates/spec-template.md (security requirements integration)  
  ✅ .specify/templates/tasks-template.md (security and testing discipline)
Follow-up TODOs: None - all placeholders resolved
-->

# Specit Project Constitution

## Core Principles

### I. Security First (NON-NEGOTIABLE)
Security considerations MUST be integrated at every development phase. All authentication, authorization, and data handling decisions MUST follow industry best practices. Security reviews are mandatory for all features touching user data, external APIs, or authentication flows. Zero-trust principles apply to all system interactions.

### II. Modern Stable Dependencies
All libraries and frameworks MUST use the latest stable versions with compatible version ranges. Core stack: Node.js (LTS), Next.js (stable), React (stable), better-auth, Drizzle ORM, PostgreSQL, Tailwind CSS, Zod, and shadcn/ui. Version compatibility MUST be verified and maintained across the entire dependency tree.

### III. Test-First Development (NON-NEGOTIABLE)
Test-Driven Development is mandatory: Tests written → User approved → Tests fail → Then implement. Red-Green-Refactor cycle strictly enforced. All security-critical components require comprehensive test coverage including edge cases and failure scenarios.

### IV. Type Safety and Validation
All data flows MUST be type-safe using TypeScript and validated using Zod schemas. API boundaries, database interactions, and user inputs require explicit validation. Runtime type checking is mandatory for external data sources.

### V. Observability and Monitoring
Structured logging, error tracking, and performance monitoring are required for all production features. Security events, authentication attempts, and data access patterns MUST be logged. Debugging capabilities through comprehensive logging and metrics collection.

## Security Standards

Security requirements are non-negotiable and supersede convenience considerations:

- Authentication via better-auth with secure session management
- use Organization plugin to manage Tenants & user roles
- Input validation and sanitization at all boundaries
- SQL injection prevention through Drizzle ORM parameterized queries
- XSS protection via proper output encoding
- CSRF protection for state-changing operations
- Rate limiting and abuse prevention
- Secure headers and HTTPS enforcement
- Regular security dependency updates

## Technology Stack Requirements

Mandatory technology choices ensuring compatibility and security:

**Core Framework**: Next.js (latest stable) with React (latest stable)
**Authentication**: better-auth for secure authentication flows
**Database**: PostgreSQL with Drizzle ORM for type-safe database operations
**Validation**: Zod for runtime type validation and schema definition
**Styling**: Tailwind CSS with shadcn/ui components
**Runtime**: Node.js LTS version with TypeScript

Version compatibility MUST be maintained and verified during updates. Dependency security scanning is mandatory.

## Development Workflow

Quality gates ensure security and reliability:

- All code MUST pass TypeScript compilation without errors
- Security linting rules MUST pass (no exceptions without documented rationale)
- Test coverage requirements: 90%+ for security-critical paths, 70%+ for general code
- Code review mandatory for all changes, with security focus review for authentication/data handling
- Automated security scanning in CI/CD pipeline
- Performance budgets and monitoring for user-facing features

## Governance

This constitution supersedes all other development practices and preferences. All feature implementations, code reviews, and architectural decisions MUST comply with these principles.

Amendment process requires documentation of rationale, impact analysis, and migration plan. Security principles cannot be diluted or compromised for convenience.

All development agents and team members MUST verify constitutional compliance during implementation phases.

**Version**: 1.0.0 | **Ratified**: 2025-10-03 | **Last Amended**: 2025-10-03