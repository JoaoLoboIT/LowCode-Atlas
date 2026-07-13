import express from 'express';

import { errorHandler } from './middleware/error-handler.ts';
import { applicationsRouter } from './routes/applications.ts';
import { dashboardRouter } from './routes/dashboard.ts';
import { healthRouter } from './routes/health.ts';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.use('/api/health', healthRouter);
  app.use('/api/applications', applicationsRouter);
  app.use('/api/dashboard', dashboardRouter);

  app.use((_request, response) => {
    response.status(404).json({
      error: 'Rota não encontrada.',
    });
  });
  app.use(errorHandler);

  return app;
}
