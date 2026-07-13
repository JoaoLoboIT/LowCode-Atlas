import express from 'express';

import { healthRouter } from './routes/health.ts';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.use('/api/health', healthRouter);

  app.use((_request, response) => {
    response.status(404).json({
      error: 'Rota não encontrada.',
    });
  });

  return app;
}
