import { Router } from 'express';

import {
  applicationPlatforms,
  applicationStatuses,
  type ApplicationFilters,
  type ApplicationPlatform,
  type ApplicationStatus,
} from '../domain/application.ts';
import { findApplications, insertApplication } from '../repositories/application-repository.ts';
import { parseApplicationInput } from '../validation/application.ts';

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
