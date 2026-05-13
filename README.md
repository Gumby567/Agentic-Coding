# Task Tracker API

A simple Node.js/Express REST API for managing tasks, built with TypeScript.

## Stack

- **Runtime**: Node.js 18+
- **Framework**: Express 4
- **Language**: TypeScript 5
- **Validation**: Zod
- **Testing**: Jest + Supertest
- **Storage**: In-memory (`Map`) — no database required

## Quick Start

```bash
npm install
npm run dev
# → Server running at http://localhost:3000
```

Verify it's up:
```bash
curl http://localhost:3000/health
# {"status":"ok"}
```

## Scripts

| Command       | Description                    |
|---------------|--------------------------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start`   | Run compiled production server |
| `npm test`    | Run Jest test suite            |

## API

See [docs/api.md](docs/api.md) for full endpoint documentation.

### Endpoints at a glance

| Method | Path          | Description       |
|--------|---------------|-------------------|
| GET    | /health       | Health check      |
| GET    | /tasks        | List all tasks    |
| POST   | /tasks        | Create a task     |
| GET    | /tasks/:id    | Get a task        |
| PUT    | /tasks/:id    | Update a task     |
| DELETE | /tasks/:id    | Delete a task     |

## Project Structure

```
src/
  app.ts           ← Express app + middleware + routes
  server.ts        ← HTTP server entry point
  routes/
    health.ts      ← GET /health
    tasks.ts       ← CRUD /tasks
  schemas/
    task.ts        ← Zod schemas + Task type
tests/
  health.test.ts
  tasks.test.ts
docs/
  api.md           ← Full API documentation
```
