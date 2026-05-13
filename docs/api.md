# Task Tracker API – Documentation

Base URL: `http://localhost:3000`

All requests and responses use `application/json`.

---

## Data Model

| Field         | Type                              | Notes                        |
|---------------|-----------------------------------|------------------------------|
| `id`          | string (UUID v4)                  | Auto-generated               |
| `title`       | string                            | Required. Max 200 characters |
| `description` | string                            | Optional                     |
| `status`      | `"todo"` \| `"in_progress"` \| `"done"` | Defaults to `"todo"`    |
| `createdAt`   | string (ISO 8601)                 | Auto-generated               |
| `updatedAt`   | string (ISO 8601)                 | Auto-updated on change       |

---

## Endpoints

### `GET /health`

Health check.

**Response `200`**
```json
{ "status": "ok" }
```

---

### `GET /tasks`

Returns all tasks as an array (empty array if none exist).

**Response `200`**
```json
[
  {
    "id": "a1b2c3d4-...",
    "title": "Write tests",
    "description": "Cover all edge cases",
    "status": "in_progress",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:05:00.000Z"
  }
]
```

**curl example**
```bash
curl http://localhost:3000/tasks
```

---

### `POST /tasks`

Create a new task.

**Request body**

| Field         | Type   | Required | Notes             |
|---------------|--------|----------|-------------------|
| `title`       | string | ✅        | Max 200 characters |
| `description` | string | ❌        |                   |
| `status`      | string | ❌        | Defaults to `"todo"` |

```json
{
  "title": "Set up CI",
  "description": "Add GitHub Actions workflow",
  "status": "todo"
}
```

**Response `201`** – the created task object.

**Response `400`** – validation error.
```json
{
  "error": "Validation failed",
  "details": ["title: Title is required"]
}
```

**curl example**
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Set up CI","description":"Add GitHub Actions workflow"}'
```

---

### `GET /tasks/:id`

Get a single task by its UUID.

**Response `200`** – the task object.

**Response `404`**
```json
{ "error": "Task not found" }
```

**curl example**
```bash
curl http://localhost:3000/tasks/a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

---

### `PUT /tasks/:id`

Update one or more fields of an existing task. All fields are optional — only the fields you send are changed.

**Request body** (all fields optional)

```json
{
  "title": "Updated title",
  "status": "done"
}
```

**Response `200`** – the updated task object.

**Response `400`** – validation error.

**Response `404`** – task not found.

**curl example**
```bash
curl -X PUT http://localhost:3000/tasks/a1b2c3d4-e5f6-7890-abcd-ef1234567890 \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'
```

---

### `DELETE /tasks/:id`

Delete a task permanently.

**Response `204`** – no body.

**Response `404`** – task not found.

**curl example**
```bash
curl -X DELETE http://localhost:3000/tasks/a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

---

## Error Format

All error responses follow this shape:

```json
{
  "error": "Human-readable message",
  "details": ["Optional array of per-field validation messages"]
}
```

| HTTP Status | Meaning                  |
|-------------|--------------------------|
| 400         | Validation error          |
| 404         | Resource not found        |
| 500         | Unexpected server error   |
