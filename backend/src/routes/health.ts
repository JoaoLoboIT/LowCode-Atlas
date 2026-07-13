import { Router } from 'express';

import { environment } from '../config/environment.ts';
import { pingDatabase } from '../database/mongo.ts';

export const healthRouter = Router();

healthRouter.get('/', async (_request, response) => {
  const timestamp = new Date().toISOString();

  try {
    const responseTimeMs = await pingDatabase();

    response.json({
      status: 'ok',
      service: 'lowcode-atlas-api',
      timestamp,
      database: {
        status: 'connected',
        name: environment.mongodbDatabase,
        responseTimeMs,
      },
    });
  } catch (error) {
    console.error('Falha ao verificar o MongoDB:', error);

    response.status(503).json({
      status: 'degraded',
      service: 'lowcode-atlas-api',
      timestamp,
      database: {
        status: 'unavailable',
        name: environment.mongodbDatabase,
      },
    });
  }
});
