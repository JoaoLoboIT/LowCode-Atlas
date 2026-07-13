import { Router } from 'express';

import { getDashboard } from '../repositories/dashboard-repository.ts';

export const dashboardRouter = Router();

dashboardRouter.get('/', async (_request, response) => {
  response.json(await getDashboard());
});
