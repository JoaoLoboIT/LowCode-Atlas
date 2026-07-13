import { Router } from 'express';

import {
  applicationPlatforms,
  applicationCriticalities,
  applicationSorts,
  applicationStatuses,
  environmentTypes,
  type ApplicationCriticality,
  type ApplicationFilters,
  type ApplicationPlatform,
  type ApplicationSort,
  type ApplicationStatus,
  type EnvironmentType,
} from '../domain/application.ts';
import {
  addConnector,
  addEnvironment,
  addGovernanceReview,
  findApplicationById,
  findApplications,
  insertApplication,
  updateApplication,
} from '../repositories/application-repository.ts';
import {
  insertApplicationVersion,
  listApplicationVersions,
} from '../repositories/application-version-repository.ts';
import {
  parseApplicationInput,
  parseApplicationVersionInput,
  parseConnectorInput,
  parseEnvironmentInput,
  parseGovernanceReviewInput,
} from '../validation/application.ts';

export const applicationsRouter = Router();

function readQueryValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

applicationsRouter.get('/', async (request, response) => {
  const search = readQueryValue(request.query.search);
  const platformValue = readQueryValue(request.query.platform);
  const statusValue = readQueryValue(request.query.status);
  const criticalityValue = readQueryValue(request.query.criticality);
  const environmentValue = readQueryValue(request.query.environment);
  const sortValue = readQueryValue(request.query.sort);
  const team = readQueryValue(request.query.team);
  const connector = readQueryValue(request.query.connector);
  const filters: ApplicationFilters = {
    ...(search ? { search } : {}),
    ...(platformValue && applicationPlatforms.includes(platformValue as ApplicationPlatform)
      ? { platform: platformValue as ApplicationPlatform }
      : {}),
    ...(statusValue && applicationStatuses.includes(statusValue as ApplicationStatus)
      ? { status: statusValue as ApplicationStatus }
      : {}),
    ...(criticalityValue
      && applicationCriticalities.includes(criticalityValue as ApplicationCriticality)
      ? { criticality: criticalityValue as ApplicationCriticality }
      : {}),
    ...(environmentValue && environmentTypes.includes(environmentValue as EnvironmentType)
      ? { environment: environmentValue as EnvironmentType }
      : {}),
    ...(sortValue && applicationSorts.includes(sortValue as ApplicationSort)
      ? { sort: sortValue as ApplicationSort }
      : {}),
    ...(team ? { team } : {}),
    ...(connector ? { connector } : {}),
  };

  const applications = await findApplications(filters);
  response.json({ applications, total: applications.length });
});

applicationsRouter.post('/', async (request, response) => {
  const input = parseApplicationInput(request.body);
  const application = await insertApplication(input);

  response.status(201).json({ application });
});

applicationsRouter.patch('/:id', async (request, response) => {
  const input = parseApplicationInput(request.body);
  const result = await updateApplication(request.params.id ?? '', input);

  if (result.status === 'not-found') {
    response.status(404).json({ error: 'Aplicação não encontrada.' });
    return;
  }

  response.json({ application: result.application });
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

applicationsRouter.post('/:id/connectors', async (request, response) => {
  const input = parseConnectorInput(request.body);
  const result = await addConnector(request.params.id ?? '', input);

  if (result.status === 'not-found') {
    response.status(404).json({ error: 'Aplicação não encontrada.' });
    return;
  }

  if (result.status === 'invalid-environment') {
    response.status(400).json({
      error: 'O ambiente selecionado não pertence a essa aplicação.',
      fields: { environmentId: 'Selecione um ambiente cadastrado na aplicação.' },
    });
    return;
  }

  if (result.status === 'duplicate') {
    response.status(409).json({
      error: 'Esse conector já foi cadastrado no mesmo escopo.',
      fields: { name: 'Use outro nome ou selecione outro ambiente.' },
    });
    return;
  }

  response.status(201).json({ application: result.application });
});

applicationsRouter.post('/:id/governance-reviews', async (request, response) => {
  const input = parseGovernanceReviewInput(request.body);
  const result = await addGovernanceReview(request.params.id ?? '', input);

  if (result.status === 'not-found') {
    response.status(404).json({ error: 'Aplicação não encontrada.' });
    return;
  }

  response.status(201).json({ application: result.application });
});

applicationsRouter.get('/:id/versions', async (request, response) => {
  const result = await listApplicationVersions(request.params.id ?? '');
  if (result.status === 'not-found') {
    response.status(404).json({ error: 'Aplicação não encontrada.' });
    return;
  }

  response.json({ versions: result.versions, total: result.versions.length });
});

applicationsRouter.post('/:id/versions', async (request, response) => {
  const input = parseApplicationVersionInput(request.body);
  const result = await insertApplicationVersion(request.params.id ?? '', input);

  if (result.status === 'not-found') {
    response.status(404).json({ error: 'Aplicação não encontrada.' });
    return;
  }
  if (result.status === 'duplicate') {
    response.status(409).json({
      error: 'Essa versão já foi registrada para a aplicação.',
      fields: { version: 'Informe um número de versão diferente.' },
    });
    return;
  }

  response.status(201).json({ version: result.version });
});
