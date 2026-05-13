import express, { Application, Request, Response, NextFunction } from 'express';
import healthRouter from './routes/health';
import tasksRouter from './routes/tasks';

const app: Application = express();

// Parse JSON bodies
app.use(express.json());

// Routes
app.use('/', healthRouter);
app.use('/tasks', tasksRouter);

// 404 handler for unmatched routes
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
