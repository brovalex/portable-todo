import { Router, Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';

const TODO_FILE = process.env.TODO_FILE_PATH ?? '/home/sync/todo.txt';
const DONE_FILE = process.env.DONE_FILE_PATH ?? '/home/sync/done.txt';

export const todosRouter = Router();

todosRouter.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

todosRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const [content, stat] = await Promise.all([
      fs.readFile(TODO_FILE, 'utf-8').catch(() => ''),
      fs.stat(TODO_FILE).catch(() => null),
    ]);
    res.json({
      content,
      mtime: stat?.mtime.toISOString() ?? null,
    });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

todosRouter.post('/', async (req: Request, res: Response) => {
  const { content } = req.body as { content?: string };
  if (typeof content !== 'string') {
    res.status(400).json({ error: 'content must be a string' });
    return;
  }
  try {
    await fs.mkdir(path.dirname(TODO_FILE), { recursive: true });
    await fs.writeFile(TODO_FILE, content, 'utf-8');
    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});
