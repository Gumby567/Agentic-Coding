# Copilot Instructions

## Project: Task Tracker API

### Stack
- Node.js 18+ / Express 4 / TypeScript 5
- Zod for validation
- Jest + Supertest for tests
- In-memory Map for storage (no DB)

### Conventions
- All source files go in `src/`, test files in `tests/`
- Use named exports for routers; default export from `app.ts`
- Validate all request bodies with Zod before touching business logic
- Return 400 for validation errors, 404 for missing resources, 204 (no body) for deletes
- Timestamps are ISO 8601 strings (use `new Date().toISOString()`)
- IDs are UUID v4 (use the `uuid` package)
- Never use `any` — use strict TypeScript types
- Tests must reset shared state (`tasks.clear()`) in `beforeEach`
