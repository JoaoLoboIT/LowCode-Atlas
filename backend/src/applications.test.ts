import type { AddressInfo } from 'node:net';

import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { createApp } from './app.ts';
import { closeDatabase, getDatabase } from './database/mongo.ts';
import { seedDemoData } from './database/seed.ts';
import { ensureDatabaseStructure, resetDatabaseSetupForTests } from './database/setup.ts';

let baseUrl: string;
let server: ReturnType<ReturnType<typeof createApp>['listen']>;

beforeAll(async () => {
  const app = createApp();
  server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

beforeEach(async () => {
  const database = await getDatabase();
  await database.dropDatabase();
  resetDatabaseSetupForTests();
  await ensureDatabaseStructure();
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  const database = await getDatabase();
  await database.dropDatabase();
  await closeDatabase();
});

const validApplication = {
  internalCode: 'APP-001',
  name: 'Portal de Solicitações',
  description: 'Centraliza solicitações internas da empresa.',
  platform: 'power-platform',
  team: 'Automação Corporativa',
  owner: 'Marina Costa',
  status: 'production',
  criticality: 'high',
};

describe('API de aplicações', () => {
  it('cadastra e consulta uma aplicação', async () => {
    const createResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validApplication),
    });
    const created = await createResponse.json();

    expect(createResponse.status).toBe(201);
    expect(created.application).toMatchObject(validApplication);
    expect(created.application.id).toBeTypeOf('string');

    const listResponse = await fetch(`${baseUrl}/api/applications?platform=power-platform`);
    const list = await listResponse.json();

    expect(listResponse.status).toBe(200);
    expect(list.total).toBe(1);
    expect(list.applications[0].internalCode).toBe('APP-001');
  });

  it('edita os dados principais de uma aplicação', async () => {
    const createResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validApplication),
    });
    const created = await createResponse.json();

    const updateResponse = await fetch(`${baseUrl}/api/applications/${created.application.id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ...validApplication,
        internalCode: 'APP-PORTAL',
        name: 'Portal Corporativo',
        description: '',
        status: 'development',
        owner: null,
        criticality: 'medium',
      }),
    });
    const updated = await updateResponse.json();

    expect(updateResponse.status).toBe(200);
    expect(updated.application).toMatchObject({
      internalCode: 'APP-PORTAL',
      name: 'Portal Corporativo',
      status: 'development',
      owner: null,
      criticality: 'medium',
    });
    expect(updated.application).not.toHaveProperty('description');

    const detailsResponse = await fetch(`${baseUrl}/api/applications/${created.application.id}`);
    await expect(detailsResponse.json()).resolves.toMatchObject({
      application: { internalCode: 'APP-PORTAL', name: 'Portal Corporativo' },
    });
  });

  it('filtra por equipe, ambiente, conector e criticidade e ordena por nome', async () => {
    const firstResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validApplication),
    });
    const first = await firstResponse.json();
    await fetch(`${baseUrl}/api/applications/${first.application.id}/environments`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'production', url: '', status: 'active' }),
    });
    await fetch(`${baseUrl}/api/applications/${first.application.id}/connectors`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Dataverse',
        category: 'database',
        environmentId: null,
        handlesSensitiveData: false,
      }),
    });

    await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ...validApplication,
        internalCode: 'APP-002',
        name: 'Central Financeira',
        team: 'Financeiro',
        status: 'development',
        criticality: 'medium',
      }),
    });

    const query = new URLSearchParams({
      team: 'Automação',
      environment: 'production',
      connector: 'Data',
      criticality: 'high',
      sort: 'name-asc',
    });
    const filteredResponse = await fetch(`${baseUrl}/api/applications?${query}`);
    const filtered = await filteredResponse.json();
    expect(filteredResponse.status).toBe(200);
    expect(filtered.applications).toHaveLength(1);
    expect(filtered.applications[0].id).toBe(first.application.id);

    const orderedResponse = await fetch(`${baseUrl}/api/applications?sort=name-asc`);
    const ordered = await orderedResponse.json();
    expect(ordered.applications.map((item: { name: string }) => item.name)).toEqual([
      'Central Financeira',
      'Portal de Solicitações',
    ]);
  });

  it('rejeita código interno duplicado', async () => {
    const request = () =>
      fetch(`${baseUrl}/api/applications`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(validApplication),
      });

    expect((await request()).status).toBe(201);
    const duplicate = await request();

    expect(duplicate.status).toBe(409);
    await expect(duplicate.json()).resolves.toMatchObject({
      fields: { internalCode: expect.any(String) },
    });
  });

  it('exige responsável para aplicação em produção', async () => {
    const response = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...validApplication, internalCode: 'APP-002', owner: '' }),
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      fields: { owner: expect.any(String) },
    });
  });

  it('consulta os detalhes e adiciona um ambiente embutido', async () => {
    const createResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validApplication),
    });
    const created = await createResponse.json();
    const applicationId = created.application.id as string;

    expect(created.application.environments).toEqual([]);

    const environmentResponse = await fetch(
      `${baseUrl}/api/applications/${applicationId}/environments`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          type: 'production',
          url: 'https://portal.example.com',
          status: 'active',
          notes: 'Ambiente usado pelos colaboradores.',
        }),
      },
    );
    const environmentResult = await environmentResponse.json();

    expect(environmentResponse.status).toBe(201);
    expect(environmentResult.application.environments).toHaveLength(1);
    expect(environmentResult.application.environments[0]).toMatchObject({
      type: 'production',
      url: 'https://portal.example.com/',
      status: 'active',
    });

    const detailsResponse = await fetch(`${baseUrl}/api/applications/${applicationId}`);
    const details = await detailsResponse.json();

    expect(detailsResponse.status).toBe(200);
    expect(details.application.environments[0].id).toBeTypeOf('string');
    expect(details.application.environments[0].createdAt).toBeTypeOf('string');
  });

  it('impede dois ambientes do mesmo tipo na mesma aplicação', async () => {
    const createResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validApplication),
    });
    const created = await createResponse.json();
    const endpoint = `${baseUrl}/api/applications/${created.application.id}/environments`;
    const environment = { type: 'test', url: '', status: 'active' };

    expect((await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(environment),
    })).status).toBe(201);

    const duplicate = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(environment),
    });

    expect(duplicate.status).toBe(409);
    await expect(duplicate.json()).resolves.toMatchObject({
      fields: { type: expect.any(String) },
    });
  });

  it('adiciona um conector vinculado a um ambiente', async () => {
    const createResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validApplication),
    });
    const created = await createResponse.json();
    const applicationId = created.application.id as string;

    expect(created.application.connectors).toEqual([]);

    const environmentResponse = await fetch(
      `${baseUrl}/api/applications/${applicationId}/environments`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'production', url: '', status: 'active' }),
      },
    );
    const environmentResult = await environmentResponse.json();
    const environmentId = environmentResult.application.environments[0].id as string;

    const connectorResponse = await fetch(
      `${baseUrl}/api/applications/${applicationId}/connectors`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: 'Dataverse',
          category: 'database',
          environmentId,
          handlesSensitiveData: true,
          notes: 'Armazena solicitações e dados dos responsáveis.',
        }),
      },
    );
    const connectorResult = await connectorResponse.json();

    expect(connectorResponse.status).toBe(201);
    expect(connectorResult.application.connectors[0]).toMatchObject({
      name: 'Dataverse',
      category: 'database',
      environmentId,
      handlesSensitiveData: true,
    });
    expect(connectorResult.application.connectors[0].id).toBeTypeOf('string');

    const searchResponse = await fetch(`${baseUrl}/api/applications?search=Dataverse`);
    const searchResult = await searchResponse.json();
    expect(searchResponse.status).toBe(200);
    expect(searchResult.total).toBe(1);
    expect(searchResult.applications[0].id).toBe(applicationId);
  });

  it('valida o ambiente e impede conector duplicado no mesmo escopo', async () => {
    const createResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validApplication),
    });
    const created = await createResponse.json();
    const endpoint = `${baseUrl}/api/applications/${created.application.id}/connectors`;
    const connector = {
      name: 'SharePoint',
      category: 'productivity',
      environmentId: null,
      handlesSensitiveData: false,
    };

    expect((await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(connector),
    })).status).toBe(201);

    const duplicate = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...connector, name: 'sharepoint' }),
    });
    expect(duplicate.status).toBe(409);

    const invalidEnvironment = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ...connector,
        name: 'API corporativa',
        environmentId: '507f1f77bcf86cd799439011',
      }),
    });
    expect(invalidEnvironment.status).toBe(400);
    await expect(invalidEnvironment.json()).resolves.toMatchObject({
      fields: { environmentId: expect.any(String) },
    });
  });

  it('registra uma revisão de governança no histórico', async () => {
    const createResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validApplication),
    });
    const created = await createResponse.json();
    const applicationId = created.application.id as string;
    const reviewedAt = new Date();
    const nextReviewAt = new Date(reviewedAt);
    nextReviewAt.setUTCDate(nextReviewAt.getUTCDate() + 90);

    expect(created.application.governanceReviews).toEqual([]);

    const reviewResponse = await fetch(
      `${baseUrl}/api/applications/${applicationId}/governance-reviews`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          reviewedAt: reviewedAt.toISOString().slice(0, 10),
          reviewer: 'Carlos Almeida',
          result: 'action-required',
          nextReviewAt: nextReviewAt.toISOString().slice(0, 10),
          issues: ['Documentar a finalidade do conector sensível.'],
          notes: 'Revisão inicial da aplicação.',
        }),
      },
    );
    const reviewResult = await reviewResponse.json();

    expect(reviewResponse.status).toBe(201);
    expect(reviewResult.application.governanceReviews[0]).toMatchObject({
      reviewer: 'Carlos Almeida',
      result: 'action-required',
      issues: ['Documentar a finalidade do conector sensível.'],
      isOverdue: false,
    });
    expect(reviewResult.application.governanceReviews[0].id).toBeTypeOf('string');
  });

  it('valida datas e problemas de uma revisão de governança', async () => {
    const createResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validApplication),
    });
    const created = await createResponse.json();
    const today = new Date().toISOString().slice(0, 10);

    const response = await fetch(
      `${baseUrl}/api/applications/${created.application.id}/governance-reviews`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          reviewedAt: today,
          reviewer: 'Carlos Almeida',
          result: 'action-required',
          nextReviewAt: today,
          issues: [],
        }),
      },
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      fields: {
        nextReviewAt: expect.any(String),
        issues: expect.any(String),
      },
    });
  });

  it('registra uma versão imutável com fotografia da configuração', async () => {
    const createResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validApplication),
    });
    const created = await createResponse.json();
    const applicationId = created.application.id as string;

    const environmentResponse = await fetch(
      `${baseUrl}/api/applications/${applicationId}/environments`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'production', url: '', status: 'active' }),
      },
    );
    const environment = await environmentResponse.json();
    const environmentId = environment.application.environments[0].id as string;
    await fetch(`${baseUrl}/api/applications/${applicationId}/connectors`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Dataverse',
        category: 'database',
        environmentId,
        handlesSensitiveData: true,
      }),
    });

    const payload = {
      version: '1.0.0',
      releasedAt: new Date().toISOString().slice(0, 10),
      createdBy: 'Ana Ribeiro',
      summary: 'Primeira versão demonstrável do portal.',
    };
    const endpoint = `${baseUrl}/api/applications/${applicationId}/versions`;
    const versionResponse = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const versionResult = await versionResponse.json();

    expect(versionResponse.status).toBe(201);
    expect(versionResult.version).toMatchObject({
      ...payload,
      releasedAt: `${payload.releasedAt}T00:00:00.000Z`,
    });
    expect(versionResult.version.snapshot).toMatchObject({
      internalCode: 'APP-001',
      environments: [expect.objectContaining({ id: environmentId, type: 'production' })],
      connectors: [expect.objectContaining({ name: 'Dataverse', handlesSensitiveData: true })],
    });

    const listResponse = await fetch(endpoint);
    const list = await listResponse.json();
    expect(listResponse.status).toBe(200);
    expect(list.total).toBe(1);

    const duplicate = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    expect(duplicate.status).toBe(409);
  });

  it('calcula as métricas e os indicadores de atenção do dashboard', async () => {
    const createResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validApplication),
    });
    const created = await createResponse.json();

    await fetch(`${baseUrl}/api/applications/${created.application.id}/connectors`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Dataverse',
        category: 'database',
        environmentId: null,
        handlesSensitiveData: true,
      }),
    });

    const response = await fetch(`${baseUrl}/api/dashboard`);
    const dashboard = await response.json();

    expect(response.status).toBe(200);
    expect(dashboard.summary).toEqual({
      totalApplications: 1,
      productionApplications: 1,
      highCriticalityApplications: 1,
      pendingReviews: 1,
      sensitiveConnectors: 1,
      applicationsNeedingAttention: 1,
    });
    expect(dashboard.byPlatform).toContainEqual({ key: 'power-platform', count: 1 });
    expect(dashboard.topConnectors).toContainEqual({ name: 'Dataverse', count: 1 });
    expect(dashboard.attentionApplications[0]).toMatchObject({
      id: created.application.id,
      level: 'high',
      reasons: expect.arrayContaining([
        'Sem revisão de governança',
        'Conector sensível sem justificativa',
      ]),
    });
  });

  it('prepara dados fictícios sem duplicar nem sobrescrever cadastros existentes', async () => {
    const customResponse = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ...validApplication,
        internalCode: 'APP-DEMO-03',
        name: 'Cadastro preservado pelo aluno',
      }),
    });
    expect(customResponse.status).toBe(201);

    await expect(seedDemoData()).resolves.toEqual({
      applicationsInserted: 3,
      applicationsPreserved: 1,
      versionsInserted: 2,
    });
    await expect(seedDemoData()).resolves.toEqual({
      applicationsInserted: 0,
      applicationsPreserved: 4,
      versionsInserted: 0,
    });

    const listResponse = await fetch(`${baseUrl}/api/applications?sort=name-asc`);
    const list = await listResponse.json();
    expect(list.total).toBe(4);
    expect(list.applications.find(
      (application: { internalCode: string }) => application.internalCode === 'APP-DEMO-03',
    ).name).toBe('Cadastro preservado pelo aluno');

    const inspection = list.applications.find(
      (application: { internalCode: string }) => application.internalCode === 'APP-DEMO-02',
    );
    const versionsResponse = await fetch(
      `${baseUrl}/api/applications/${inspection.id}/versions`,
    );
    const versions = await versionsResponse.json();
    expect(versions.total).toBe(2);
    expect(versions.versions.map((version: { version: string }) => version.version)).toEqual([
      '1.1.0',
      '1.0.0',
    ]);
    expect(versions.versions[0].snapshot.environments).toHaveLength(2);
    expect(versions.versions[1].snapshot.environments).toHaveLength(1);
  });
});
