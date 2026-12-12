# Laravel (PHP) + MySQL + Sanctum Reference

## Authentication
- Use Laravel Sanctum for SPA/mobile token auth
- Authentication guards: `auth:sanctum` or `web`
- Middleware: `auth:sanctum` on routes needing user context
- Policies for authorization: `php artisan make:policy PolicyName`
- Gate policies in `RouteServiceProvider` or via middleware

## API Conventions
- Resource routes: `Route::apiResource('resource', Controller::class)`
- Versioned URLs: `/api/v1/resources`
- Request validation: Form Requests (`php artisan make:request StoreResourceRequest`)
- Response format: JSON with `success`, `data`, `error` keys
- HTTP status codes: 200 (get), 201 (create), 204 (delete), 422 (validation), 401/403 (auth/perm)

## Database
- Eloquent models
- Migrations for schema changes
- Factories for seeders
- Use Carbon for dates

## Common Patterns
- Request/Response DTOs (Laravel Resources)
- Repository pattern optional
- Service classes for business logic
- Validation rules in Form Requests

## Testing
- PestPHP or PHPUnit
- Feature tests for every endpoint
- Authentication tests (valid token, missing token, invalid token)
- Validation tests (missing fields, wrong types)
- Authorization tests (user can't access another's resources)