import {
  applicationCriticalities,
  applicationPlatforms,
  applicationStatuses,
  connectorCategories,
  environmentStatuses,
  environmentTypes,
  governanceReviewResults,
  type ApplicationCriticality,
  type ApplicationPlatform,
  type ApplicationStatus,
  type CreateApplicationInput,
  type CreateApplicationVersionInput,
  type CreateConnectorInput,
  type CreateEnvironmentInput,
  type CreateGovernanceReviewInput,
  type ConnectorCategory,
  type EnvironmentStatus,
  type EnvironmentType,
  type GovernanceReviewResult,
} from '../domain/application.ts';

export class ApplicationValidationError extends Error {
  readonly fields: Record<string, string>;

  constructor(fields: Record<string, string>) {
    super('Dados da aplicação são inválidos.');
    this.name = 'ApplicationValidationError';
    this.fields = fields;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readRequiredText(
  value: unknown,
  field: string,
  label: string,
  minimum: number,
  maximum: number,
  errors: Record<string, string>,
): string {
  if (typeof value !== 'string' || value.trim().length < minimum) {
    errors[field] = `${label} deve ter pelo menos ${minimum} caracteres.`;
    return '';
  }

  const normalized = value.trim();
  if (normalized.length > maximum) {
    errors[field] = `${label} deve ter no máximo ${maximum} caracteres.`;
  }

  return normalized;
}

function readEnum<T extends string>(
  value: unknown,
  field: string,
  allowed: readonly T[],
  errors: Record<string, string>,
): T {
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    errors[field] = `Valor inválido para ${field}.`;
    return allowed[0] as T;
  }

  return value as T;
}

export function parseApplicationInput(body: unknown): CreateApplicationInput {
  if (!isObject(body)) {
    throw new ApplicationValidationError({ body: 'O corpo da requisição deve ser um objeto.' });
  }

  const errors: Record<string, string> = {};
  const internalCode = readRequiredText(
    body.internalCode,
    'internalCode',
    'Código interno',
    3,
    30,
    errors,
  ).toUpperCase();

  if (internalCode && !/^[A-Z0-9][A-Z0-9_-]*$/.test(internalCode)) {
    errors.internalCode = 'Use apenas letras, números, hífen e sublinhado.';
  }

  const name = readRequiredText(body.name, 'name', 'Nome', 3, 100, errors);
  const team = readRequiredText(body.team, 'team', 'Equipe', 2, 80, errors);
  const platform = readEnum<ApplicationPlatform>(
    body.platform,
    'platform',
    applicationPlatforms,
    errors,
  );
  const status = readEnum<ApplicationStatus>(
    body.status,
    'status',
    applicationStatuses,
    errors,
  );
  const criticality = readEnum<ApplicationCriticality>(
    body.criticality,
    'criticality',
    applicationCriticalities,
    errors,
  );

  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (description.length > 500) {
    errors.description = 'Descrição deve ter no máximo 500 caracteres.';
  }

  const owner = typeof body.owner === 'string' && body.owner.trim() ? body.owner.trim() : null;
  if (owner && owner.length > 100) {
    errors.owner = 'Responsável deve ter no máximo 100 caracteres.';
  }

  if (status === 'production' && !owner) {
    errors.owner = 'Aplicações em produção precisam de um responsável.';
  }

  if (Object.keys(errors).length > 0) {
    throw new ApplicationValidationError(errors);
  }

  return {
    internalCode,
    name,
    ...(description ? { description } : {}),
    platform,
    team,
    owner,
    status,
    criticality,
  };
}

export function parseEnvironmentInput(body: unknown): CreateEnvironmentInput {
  if (!isObject(body)) {
    throw new ApplicationValidationError({ body: 'O corpo da requisição deve ser um objeto.' });
  }

  const errors: Record<string, string> = {};
  const type = readEnum<EnvironmentType>(body.type, 'type', environmentTypes, errors);
  const status = readEnum<EnvironmentStatus>(
    body.status,
    'status',
    environmentStatuses,
    errors,
  );

  const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
  let url: string | null = null;
  if (rawUrl) {
    try {
      const parsedUrl = new URL(rawUrl);
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error('invalid protocol');
      url = parsedUrl.toString();
    } catch {
      errors.url = 'Informe uma URL completa iniciada por http:// ou https://.';
    }
  }

  if (rawUrl.length > 300) {
    errors.url = 'URL deve ter no máximo 300 caracteres.';
  }

  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  if (notes.length > 300) {
    errors.notes = 'Observações devem ter no máximo 300 caracteres.';
  }

  if (Object.keys(errors).length > 0) {
    throw new ApplicationValidationError(errors);
  }

  return {
    type,
    url,
    status,
    ...(notes ? { notes } : {}),
  };
}

export function parseConnectorInput(body: unknown): CreateConnectorInput {
  if (!isObject(body)) {
    throw new ApplicationValidationError({ body: 'O corpo da requisição deve ser um objeto.' });
  }

  const errors: Record<string, string> = {};
  const name = readRequiredText(body.name, 'name', 'Nome', 2, 100, errors);
  const category = readEnum<ConnectorCategory>(
    body.category,
    'category',
    connectorCategories,
    errors,
  );

  let environmentId: string | null = null;
  if (body.environmentId !== null && body.environmentId !== undefined && body.environmentId !== '') {
    if (typeof body.environmentId !== 'string' || !/^[a-f\d]{24}$/i.test(body.environmentId)) {
      errors.environmentId = 'Selecione um ambiente válido.';
    } else {
      environmentId = body.environmentId;
    }
  }

  if (typeof body.handlesSensitiveData !== 'boolean') {
    errors.handlesSensitiveData = 'Informe se o conector trata dados sensíveis.';
  }

  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  if (notes.length > 300) {
    errors.notes = 'Observações devem ter no máximo 300 caracteres.';
  }

  if (Object.keys(errors).length > 0) {
    throw new ApplicationValidationError(errors);
  }

  return {
    name,
    category,
    environmentId,
    handlesSensitiveData: body.handlesSensitiveData as boolean,
    ...(notes ? { notes } : {}),
  };
}

export function parseGovernanceReviewInput(body: unknown): CreateGovernanceReviewInput {
  if (!isObject(body)) {
    throw new ApplicationValidationError({ body: 'O corpo da requisição deve ser um objeto.' });
  }

  const errors: Record<string, string> = {};
  const reviewer = readRequiredText(body.reviewer, 'reviewer', 'Responsável', 3, 100, errors);
  const result = readEnum<GovernanceReviewResult>(
    body.result,
    'result',
    governanceReviewResults,
    errors,
  );
  const reviewedAt = readCalendarDate(body.reviewedAt, 'reviewedAt', 'Data da revisão', errors);
  const nextReviewAt = readCalendarDate(
    body.nextReviewAt,
    'nextReviewAt',
    'Próxima revisão',
    errors,
  );

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (reviewedAt && reviewedAt > today) {
    errors.reviewedAt = 'A data da revisão não pode estar no futuro.';
  }
  if (reviewedAt && nextReviewAt && nextReviewAt <= reviewedAt) {
    errors.nextReviewAt = 'A próxima revisão deve ocorrer depois da revisão atual.';
  }

  let issues: string[] = [];
  if (!Array.isArray(body.issues)) {
    errors.issues = 'Problemas encontrados devem ser enviados como uma lista.';
  } else {
    issues = [...new Set(body.issues
      .filter((issue): issue is string => typeof issue === 'string')
      .map((issue) => issue.trim())
      .filter(Boolean))];
    if (
      body.issues.some((issue) => typeof issue !== 'string')
      || issues.length > 10
      || issues.some((issue) => issue.length < 2 || issue.length > 160)
    ) {
      errors.issues = 'Informe até 10 problemas, com 2 a 160 caracteres cada.';
    }
  }

  if (result === 'action-required' && issues.length === 0) {
    errors.issues = 'Uma revisão com ação necessária deve informar pelo menos um problema.';
  }

  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  if (notes.length > 500) {
    errors.notes = 'Observações devem ter no máximo 500 caracteres.';
  }

  if (Object.keys(errors).length > 0 || !reviewedAt || !nextReviewAt) {
    throw new ApplicationValidationError(errors);
  }

  return {
    reviewedAt,
    reviewer,
    result,
    nextReviewAt,
    issues,
    ...(notes ? { notes } : {}),
  };
}

function readCalendarDate(
  value: unknown,
  field: string,
  label: string,
  errors: Record<string, string>,
): Date | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    errors[field] = `${label} deve ser informada.`;
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    errors[field] = `${label} é inválida.`;
    return null;
  }

  return date;
}

export function parseApplicationVersionInput(body: unknown): CreateApplicationVersionInput {
  if (!isObject(body)) {
    throw new ApplicationValidationError({ body: 'O corpo da requisição deve ser um objeto.' });
  }

  const errors: Record<string, string> = {};
  const version = readRequiredText(body.version, 'version', 'Versão', 5, 20, errors);
  if (version && !/^\d+\.\d+\.\d+$/.test(version)) {
    errors.version = 'Use o formato numérico principal.secundária.correção, como 1.0.0.';
  }

  const createdBy = readRequiredText(body.createdBy, 'createdBy', 'Responsável', 3, 100, errors);
  const summary = readRequiredText(body.summary, 'summary', 'Resumo', 3, 500, errors);
  const releasedAt = readCalendarDate(
    body.releasedAt,
    'releasedAt',
    'Data da versão',
    errors,
  );
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (releasedAt && releasedAt > today) {
    errors.releasedAt = 'A data da versão não pode estar no futuro.';
  }

  if (Object.keys(errors).length > 0 || !releasedAt) {
    throw new ApplicationValidationError(errors);
  }

  return { version, releasedAt, createdBy, summary };
}
