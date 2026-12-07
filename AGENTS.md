# Backend Project Instructions

## Project Overview

This repository contains the backend API for a Personal Finance and Expense Management application.

Primary technologies:
- NestJS
- TypeScript
- PostgreSQL 18
- Prisma ORM v7
- @prisma/adapter-pg
- NestJS Config with Joi validation
- Zod DTO validation through nestjs-zod
- Swagger / OpenAPI
- JWT authentication

## Architecture and Development

1. Follow the existing NestJS modular architecture.
2. Inspect existing modules, services, controllers, DTOs, and database models before implementing changes.
3. Keep controllers focused on HTTP handling and delegate business logic to services.
4. Follow existing dependency injection and module conventions.
5. Reuse existing utilities and abstractions where appropriate.
6. Avoid unnecessary dependencies, duplicated logic, and unrelated refactoring.

## Database and Prisma

1. Use PostgreSQL 18.
2. Preserve the project's Prisma v7 setup and @prisma/adapter-pg integration.
3. Use the existing generated client configuration. Do not introduce a competing Prisma client setup.
4. Inspect the Prisma schema before proposing database changes.
5. Use migrations for schema changes. Do not modify the database schema manually as a substitute for migrations.
6. Preserve relational integrity and appropriate database constraints.
7. Use transactions when multiple database operations must succeed or fail together.
8. Never expose database credentials or secrets.

## Financial Data Integrity

1. Use Prisma Decimal or an appropriate precise decimal representation for monetary calculations.
2. Do not use JavaScript floating-point arithmetic for financial calculations without an explicit precision-safe strategy.
3. Preserve the existing API convention of returning monetary values as strings.
4. Respect the application's PHP default currency unless the requirements specify otherwise.
5. Ensure account balances and transaction history remain consistent.
6. Do not silently change transaction or balance calculation rules.

## Authentication and Authorization

1. Use the existing JWT authentication architecture.
2. Use the established current-user decorator and authenticated request context.
3. Enforce resource ownership on the server side.
4. Never trust a user ID supplied by the client as proof of ownership.
5. Protect sensitive operations and validate authorization at the service or appropriate application boundary.
6. Never introduce hardcoded development users or bypass authentication in production code.

## Validation and API Contracts

1. Follow the existing Zod and nestjs-zod DTO conventions.
2. Validate incoming data at the API boundary.
3. Keep request and response structures consistent with existing API contracts.
4. Update Swagger documentation when API behavior or endpoints change.
5. Avoid breaking existing clients without an explicit requirement.
6. Use appropriate HTTP status codes and consistent error responses.

## Testing

1. Follow existing Jest and NestJS testing conventions.
2. Add unit tests for important business logic.
3. Add or update end-to-end tests for API behavior when appropriate.
4. Cover authentication, authorization, validation, and financial calculation edge cases.
5. Never weaken existing assertions merely to make tests pass.
6. Report the exact commands executed and actual test results.

## Security

- Do not commit secrets, tokens, passwords, or environment files containing credentials.
- Do not log sensitive financial or authentication information.
- Validate and sanitize untrusted input appropriately.
- Prevent unauthorized access to accounts, transactions, and user data.
- Follow least-privilege principles.

## Working Rules

Before modifying files:
1. Inspect the relevant implementation.
2. Identify dependencies and possible side effects.
3. Explain significant design decisions when necessary.

After modifying files:
1. Run relevant checks and tests when possible.
2. Report files changed.
3. Explain important implementation details.
4. Identify incomplete work and unverified assumptions.

Do not claim successful implementation or testing without actual verification.
