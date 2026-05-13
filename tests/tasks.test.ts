import request from 'supertest';
import app from '../src/app';
import { tasks } from '../src/routes/tasks';

// Reset in-memory store before each test
beforeEach(() => {
  tasks.clear();
});

// ─── Helpers ────────────────────────────────────────────────────────────────

async function createTask(overrides: Record<string, unknown> = {}) {
  const body = { title: 'Test Task', ...overrides };
  return request(app).post('/tasks').send(body);
}

// ─── GET /tasks ──────────────────────────────────────────────────────────────

describe('GET /tasks', () => {
  it('returns an empty array when no tasks exist', async () => {
    const res = await request(app).get('/tasks');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns all created tasks', async () => {
    await createTask({ title: 'Task A' });
    await createTask({ title: 'Task B' });
    const res = await request(app).get('/tasks');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    const titles = res.body.map((t: { title: string }) => t.title);
    expect(titles).toContain('Task A');
    expect(titles).toContain('Task B');
  });
});

// ─── POST /tasks ─────────────────────────────────────────────────────────────

describe('POST /tasks', () => {
  it('creates a task with required fields only', async () => {
    const res = await createTask({ title: 'My Task' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: 'My Task',
      status: 'todo',
    });
    expect(res.body.id).toBeDefined();
    expect(res.body.createdAt).toBeDefined();
    expect(res.body.updatedAt).toBeDefined();
  });

  it('creates a task with all optional fields', async () => {
    const res = await createTask({
      title: 'Full Task',
      description: 'A description',
      status: 'in_progress',
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: 'Full Task',
      description: 'A description',
      status: 'in_progress',
    });
  });

  it('returns 400 when title is missing', async () => {
    const res = await request(app).post('/tasks').send({ description: 'no title' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details).toBeDefined();
  });

  it('returns 400 when title is empty string', async () => {
    const res = await createTask({ title: '' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('returns 400 when title exceeds 200 characters', async () => {
    const res = await createTask({ title: 'a'.repeat(201) });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('returns 400 when status is an invalid value', async () => {
    const res = await createTask({ title: 'Bad status', status: 'pending' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });
});

// ─── GET /tasks/:id ──────────────────────────────────────────────────────────

describe('GET /tasks/:id', () => {
  it('returns a task by id', async () => {
    const created = await createTask({ title: 'Find Me' });
    const { id } = created.body;

    const res = await request(app).get(`/tasks/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(id);
    expect(res.body.title).toBe('Find Me');
  });

  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).get('/tasks/non-existent-id');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Task not found');
  });
});

// ─── PUT /tasks/:id ──────────────────────────────────────────────────────────

describe('PUT /tasks/:id', () => {
  it('updates title of an existing task', async () => {
    const created = await createTask({ title: 'Original' });
    const { id } = created.body;

    const res = await request(app).put(`/tasks/${id}`).send({ title: 'Updated' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated');
    expect(res.body.id).toBe(id);
  });

  it('updates status of an existing task', async () => {
    const created = await createTask({ title: 'Status Test' });
    const { id } = created.body;

    const res = await request(app).put(`/tasks/${id}`).send({ status: 'done' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('done');
  });

  it('updates updatedAt but not createdAt', async () => {
    const created = await createTask({ title: 'Timestamp Test' });
    const { id, createdAt } = created.body;

    // Wait a tick so updatedAt can differ
    await new Promise((r) => setTimeout(r, 10));
    const res = await request(app).put(`/tasks/${id}`).send({ title: 'New Title' });
    expect(res.body.createdAt).toBe(createdAt);
    expect(res.body.updatedAt).not.toBe(createdAt);
  });

  it('returns 404 when updating a non-existent task', async () => {
    const res = await request(app).put('/tasks/missing-id').send({ title: 'Whatever' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Task not found');
  });

  it('returns 400 when update contains invalid status', async () => {
    const created = await createTask({ title: 'Validate Me' });
    const { id } = created.body;

    const res = await request(app).put(`/tasks/${id}`).send({ status: 'invalid' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('returns 400 when title is too long on update', async () => {
    const created = await createTask({ title: 'Short' });
    const { id } = created.body;

    const res = await request(app).put(`/tasks/${id}`).send({ title: 'x'.repeat(201) });
    expect(res.status).toBe(400);
  });
});

// ─── DELETE /tasks/:id ───────────────────────────────────────────────────────

describe('DELETE /tasks/:id', () => {
  it('deletes an existing task and returns 204', async () => {
    const created = await createTask({ title: 'Delete Me' });
    const { id } = created.body;

    const res = await request(app).delete(`/tasks/${id}`);
    expect(res.status).toBe(204);
    expect(res.body).toEqual({});
  });

  it('confirms task is gone after deletion', async () => {
    const created = await createTask({ title: 'Gone Soon' });
    const { id } = created.body;

    await request(app).delete(`/tasks/${id}`);
    const res = await request(app).get(`/tasks/${id}`);
    expect(res.status).toBe(404);
  });

  it('returns 404 when deleting a non-existent task', async () => {
    const res = await request(app).delete('/tasks/ghost-id');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Task not found');
  });
});
