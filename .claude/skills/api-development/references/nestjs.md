# NestJS + Prisma + Zod Reference

## Authentication
- JWT strategy with `@nestjs/jwt` and `@nestjs/passport`
- Auth guard: `JwtAuthGuard` (`AuthGuard('jwt')`)
- Current user decorator: `@CurrentUser()` with `User` entity
- Roles/permissions via guards or abilities library

## API Conventions
- Versioned URLs: `/api/v1/resources`
- RESTful plural nouns: `/api/v1/budgets`, `/api/v1/transactions`
- Decorators: `@Controller`, `@Get`, `@Post`, `@Put`, `@Delete`, `@Param`, `@Body`
- Pipes: `ValidationPipe` with `whitelist: true`, `forbidNonWhitelisted: true`
- Response format: consistent DTO output with status/ data/ error

## Database & Prisma
- Prisma ORM v7 with `@prisma/adapter-pg` for PostgreSQL 18
- Generated Prisma Client: `prisma.client`
- Use `Prisma.Decimal` for monetary values (not JavaScript floats)
- Transactions via `$transaction` on the client
- Indexes on foreign keys in schema
- Eager loading: `include` on queries

## DTOs & Validation
- Zod DTOs via `nestjs-zod` / `zod`
- `z.object()` schemas for create/update
- `@nestjs/zod` pipe integration: `zodValidationPipe`
- DTO classes extend `BaseDto` or use plain classes with pipes
- Return monetary values as **strings** from API

## Services
- Injectable service classes with `@Injectable()`
- Business logic: validation, calculations, transactions
- Delegate from controllers: thin controllers only
- Use `$transaction` for multiple DB ops that must succeed/fail together

## Pagination, Filtering, Sorting
- Use `nestjs-paginate` or manual `skip/take` with where filters
- Query DTOs with optional fields for filter/sort/page/limit
- Default sort by createdAt DESC
- Indexes support filter performance

## OpenAPI / Swagger
- `@ApiTags`, `@ApiResponse`, `@ApiParam`, `@ApiQuery` decorators
- Update docs when endpoints change
- Use `swagger-custom-exception-filter` for consistent error schemas

## Testing
- Jest with SuperTest for HTTP tests
- `test(`: happy path, validation, auth failure, not-found)
- `describe(`: group by feature/endpoint
- Mock Prisma client in unit tests
- Factory pattern (`factory-girl` or manual) for test data