import { Router } from 'express';

import {
  applicationPlatforms,
  applicationStatuses,
  type ApplicationFilters,
  type ApplicationPlatform,
  type ApplicationStatus,
} from '../domain/application.ts';
import {
  addEnvironment,
  findApplicationById,
  findApplications,
  insertApplication,
} from '../repositories/application-repository.ts';
import { parseApplicationInput, parseEnvironmentInput } from '../validation/application.ts';

export const applicationsRouter = Router();

function readQueryValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

applicationsRouter.get('/', async (request, response) => {
  const search = readQueryValue(request.query.search);
  const platformValue = readQueryValue(request.query.platform);
  const statusValue = readQueryValue(request.query.status);
  const filters: ApplicationFilters = {
    ...(search ? { search } : {}),
    ...(platformValue && applicationPlatforms.includes(platformValue as ApplicationPlatform)
      ? { platform: platformValue as ApplicationPlatform }
      : {}),
    ...(statusValue && applicationStatuses.includes(statusValue as ApplicationStatus)
      ? { status: statusValue as ApplicationStatus }
      : {}),
  };

  const applications = await findApplications(filters);
  response.json({ applications, total: applications.length });
});

applicationsRouter.post('/', async (request, response) => {
  const input = parseApplicationInput(request.body);
  const application = await insertApplication(input);

  response.status(201).json({ application });
});

applicationsRouter.get('/:id', async (request, response) => {
  const application = await findApplicationById(request.params.id ?? '');
  if (!application) {
    response.status(404).json({ error: 'Aplicação não encontrada.' });
    return;
  }

  response.json({ application });
});

applicationsRouter.post('/:id/environments', async (request, response) => {
  const input = parseEnvironmentInput(request.body);
  const result = await addEnvironment(request.params.id ?? '', input);

  if (result.status === 'not-found') {
    response.status(404).json({ error: 'Aplicação não encontrada.' });
    return;
  }

  if (result.status === 'duplicate') {
    response.status(409).json({
      error: 'Essa aplicação já possui um ambiente desse tipo.',
      fields: { type: 'Escolha outro tipo de ambiente.' },
    });
    return;
  }

  response.status(201).json({ application: result.application });
});
