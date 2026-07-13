import type {
  Application,
  ApplicationVersion,
  ApplicationFilters,
  CreateApplicationPayload,
  CreateApplicationVersionPayload,
  CreateConnectorPayload,
  CreateEnvironmentPayload,
  CreateGovernanceReviewPayload,
} from '../types/application';

type ErrorResponse = {
  error?: string;
  fields?: Record<string, string>;
};

export class ApiError extends Error {
  readonly fields: Record<string, string>;

  constructor(message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.fields = fields;
  }
}

async function readError(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => ({}))) as ErrorResponse;
  return new ApiError(body.error ?? 'Não foi possível concluir a operação.', body.fields);
}

export async function listApplications(
  filters: ApplicationFilters,
  signal?: AbortSignal,
): Promise<Application[]> {
  const query = buildApplicationQuery(filters);

  const response = await fetch(`/api/applications?${query}`, { signal });
  if (!response.ok) throw await readError(response);

  const body = (await response.json()) as { applications: Application[] };
  return body.applications;
}

export function buildApplicationQuery(filters: ApplicationFilters): string {
  const search = new URLSearchParams();
  if (filters.search.trim()) search.set('search', filters.search.trim());
  if (filters.platform) search.set('platform', filters.platform);
  if (filters.status) search.set('status', filters.status);
  if (filters.criticality) search.set('criticality', filters.criticality);
  if (filters.team.trim()) search.set('team', filters.team.trim());
  if (filters.environment) search.set('environment', filters.environment);
  if (filters.connector.trim()) search.set('connector', filters.connector.trim());
  search.set('sort', filters.sort);
  return search.toString();
}

export async function createApplication(
  payload: CreateApplicationPayload,
): Promise<Application> {
  const response = await fetch('/api/applications', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw await readError(response);

  const body = (await response.json()) as { application: Application };
  return body.application;
}

export async function updateApplication(
  applicationId: string,
  payload: CreateApplicationPayload,
): Promise<Application> {
  const response = await fetch(`/api/applications/${applicationId}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw await readError(response);

  const body = (await response.json()) as { application: Application };
  return body.application;
}

export async function getApplication(id: string, signal?: AbortSignal): Promise<Application> {
  const response = await fetch(`/api/applications/${id}`, { signal });
  if (!response.ok) throw await readError(response);

  const body = (await response.json()) as { application: Application };
  return body.application;
}

export async function createEnvironment(
  applicationId: string,
  payload: CreateEnvironmentPayload,
): Promise<Application> {
  const response = await fetch(`/api/applications/${applicationId}/environments`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw await readError(response);

  const body = (await response.json()) as { application: Application };
  return body.application;
}

export async function createConnector(
  applicationId: string,
  payload: CreateConnectorPayload,
): Promise<Application> {
  const response = await fetch(`/api/applications/${applicationId}/connectors`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      environmentId: payload.environmentId || null,
    }),
  });

  if (!response.ok) throw await readError(response);

  const body = (await response.json()) as { application: Application };
  return body.application;
}

export async function createGovernanceReview(
  applicationId: string,
  payload: CreateGovernanceReviewPayload,
): Promise<Application> {
  const response = await fetch(`/api/applications/${applicationId}/governance-reviews`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw await readError(response);

  const body = (await response.json()) as { application: Application };
  return body.application;
}

export async function listApplicationVersions(
  applicationId: string,
  signal?: AbortSignal,
): Promise<ApplicationVersion[]> {
  const response = await fetch(`/api/applications/${applicationId}/versions`, { signal });
  if (!response.ok) throw await readError(response);

  const body = (await response.json()) as { versions: ApplicationVersion[] };
  return body.versions;
}

export async function createApplicationVersion(
  applicationId: string,
  payload: CreateApplicationVersionPayload,
): Promise<ApplicationVersion> {
  const response = await fetch(`/api/applications/${applicationId}/versions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw await readError(response);

  const body = (await response.json()) as { version: ApplicationVersion };
  return body.version;
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) return false;
    const body = (await response.json()) as { status: string; database?: { status?: string } };
    return body.status === 'ok' && body.database?.status === 'connected';
  } catch {
    return false;
  }
}
