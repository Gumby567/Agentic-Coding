import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { ZodError } from 'zod';
import { CreateTaskSchema, UpdateTaskSchema, Task } from '../schemas/task';

const router = Router();

// In-memory store
const tasks = new Map<string, Task>();

// Helper: format ZodError into readable messages
function formatZodError(error: ZodError): string[] {
  return error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
}

// GET /tasks — list all tasks
router.get('/', (_req: Request, res: Response) => {
  const allTasks = Array.from(tasks.values());
  res.json(allTasks);
});

// POST /tasks — create a task
router.post('/', (req: Request, res: Response) => {
  const parsed = CreateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: formatZodError(parsed.error),
    });
    return;
  }

  const now = new Date().toISOString();
  const task: Task = {
    id: uuidv4(),
    title: parsed.data.title,
    description: parsed.data.description,
    status: parsed.data.status,
    createdAt: now,
    updatedAt: now,
  };

  tasks.set(task.id, task);
  res.status(201).json(task);
});

// GET /tasks/:id — get a single task
router.get('/:id', (req: Request, res: Response) => {
  const task = tasks.get(req.params.id);
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  res.json(task);
});

// PUT /tasks/:id — update a task
router.put('/:id', (req: Request, res: Response) => {
  const task = tasks.get(req.params.id);
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const parsed = UpdateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: formatZodError(parsed.error),
    });
    return;
  }

  const updated: Task = {
    ...task,
    ...(parsed.data.title !== undefined && { title: parsed.data.title }),
    ...(parsed.data.description !== undefined && { description: parsed.data.description }),
    ...(parsed.data.status !== undefined && { status: parsed.data.status }),
    updatedAt: new Date().toISOString(),
  };

  tasks.set(task.id, updated);
  res.json(updated);
});

// DELETE /tasks/:id — delete a task
router.delete('/:id', (req: Request, res: Response) => {
  if (!tasks.has(req.params.id)) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  tasks.delete(req.params.id);
  res.status(204).send();
});

// Export the store so tests can reset it
export { tasks };
export default router;
