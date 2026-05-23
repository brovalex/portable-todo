import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { todosRouter } from './routes/todos';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
const API_KEY = process.env.API_KEY;

app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '5mb' }));

app.use(
  rateLimit({
    windowMs: 60_000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// API key auth
app.use('/todos', (req, res, next) => {
  if (!API_KEY) return next();
  const auth = req.headers.authorization;
  if (!auth || auth !== `Bearer ${API_KEY}`) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
});

app.use('/todos', todosRouter);

app.get('/', (_req, res) => res.json({ service: 'portable-todo-shim', version: '1.0.0' }));

app.listen(PORT, () => {
  console.log(`portable-todo shim listening on :${PORT}`);
});
