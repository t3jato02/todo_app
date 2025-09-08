// server/index.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

// Reitit
import todoRouter from './routers/todoRouter.js';
import userRouter from './routers/userRouter.js';

const app = express();
const port = Number(process.env.PORT) || 3001;

// CORS + body-parsers
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Health-check
app.get('/health', (_req, res) => res.json({ ok: true }));

// Reitit
app.use('/', todoRouter);
app.use('/user', userRouter);

// 404, jos mikään reitti ei osunut
app.use((req, _res, next) => {
  const err = new Error(`Not found: ${req.method} ${req.originalUrl}`);
  err.status = 404;
  next(err);
});

// Keskitetty virhekäsittelijä – aina viimeisenä
app.use((err, req, res, _next) => {
  const status = err?.status || 500;

  // Ei-tyhjä viesti
  const message =
    (typeof err?.message === 'string' && err.message.trim()) ||
    (typeof err === 'string' && err) ||
    'Internal server error';

  // Palautetaan hyödylliset kentät (esim. PG-koodit: 42P01, 23505 jne.)
  const body = {
    error: message,
    code: err?.code || undefined,
    detail: err?.detail || undefined,
  };

  // Logitus palvelimen puolelle
  console.error(
    `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${status}`,
    { message: err?.message, code: err?.code, detail: err?.detail, stack: err?.stack }
  );

  res.status(status).json(body);
});

// Kaappaa odottamattomat virheet
process.on('unhandledRejection', (reason) => {
  console.error('UNHANDLED REJECTION:', reason);
});
process.on('uncaughtException', (error) => {
  console.error('UNCAUGHT EXCEPTION:', error);
});

app.listen(port, () => {
  console.log(`🚀 API listening at http://localhost:${port}`);
});
