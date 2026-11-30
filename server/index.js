import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { getConfig } from './config.js';
import apiRouter from './routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

export function createApp() {
  const cfg = getConfig();
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:'],
          mediaSrc: ["'self'", 'blob:'],
          connectSrc: ["'self'"],
          manifestSrc: ["'self'"],
          workerSrc: ["'self'"],
        },
      },
    }),
  );

  app.use(
    cors({
      origin: cfg.nodeEnv === 'production' ? cfg.corsOrigin : [cfg.corsOrigin, 'http://127.0.0.1:5173'],
      exposedHeaders: ['x-travelmitra-session'],
    }),
  );

  app.use(express.json({ limit: '1mb' }));

  app.use('/api', apiRouter);

  if (cfg.nodeEnv === 'production') {
    const distDir = path.join(rootDir, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Safe global error handler without stack trace leakage in production
  app.use((err, _req, res, _next) => {
    const status = err.statusCode || (err.code === 'LIMIT_FILE_SIZE' ? 413 : 500);
    const message =
      cfg.nodeEnv === 'production' && status === 500
        ? 'An internal server error occurred. Please try again.'
        : err.message || 'Unexpected error.';
    res.status(status).json({ error: message });
  });

  return app;
}

// Start server only when executed directly (not when imported by Vitest)
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const cfg = getConfig();
  const app = createApp();
  app.listen(cfg.port, () => {
    console.log(`TravelMitra backend listening on http://localhost:${cfg.port}`);
  });
}
