export const platformOptions = [
  { value: 'power-platform', label: 'Microsoft Power Platform' },
  { value: 'sydle-one', label: 'Sydle One' },
  { value: 'outsystems', label: 'OutSystems' },
  { value: 'mendix', label: 'Mendix' },
  { value: 'other', label: 'Outra plataforma' },
] as const;

export const statusOptions = [
  { value: 'development', label: 'Em desenvolvimento' },
  { value: 'production', label: 'Em produção' },
  { value: 'inactive', label: 'Inativa' },
  { value: 'archived', label: 'Arquivada' },
] as const;

export const criticalityOptions = [
  { value: 'low', label: 'Baixa' },
  { value: 'medium', label: 'Média' },
  { value: 'high', label: 'Alta' },
] as const;

export const environmentTypeOptions = [
  { value: 'development', label: 'Desenvolvimento' },
  { value: 'test', label: 'Teste' },
  { value: 'staging', label: 'Homologação' },
  { value: 'production', label: 'Produção' },
] as const;

export const environmentStatusOptions = [
  { value: 'active', label: 'Ativo' },
  { value: 'inactive', label: 'Inativo' },
] as const;

export const connectorCategoryOptions = [
  { value: 'database', label: 'Banco de dados' },
  { value: 'api', label: 'API ou serviço web' },
  { value: 'file-storage', label: 'Arquivos e armazenamento' },
  { value: 'productivity', label: 'Produtividade' },
  { value: 'messaging', label: 'Mensageria' },
  { value: 'custom', label: 'Personalizado' },
] as const;

export const governanceReviewResultOptions = [
  { value: 'approved', label: 'Aprovada' },
  { value: 'approved-with-notes', label: 'Aprovada com observações' },
  { value: 'action-required', label: 'Ação necessária' },
] as const;

export type ApplicationPlatform = (typeof platformOptions)[number]['value'];
export type ApplicationStatus = (typeof statusOptions)[number]['value'];
export type ApplicationCriticality = (typeof criticalityOptions)[number]['value'];
export type EnvironmentType = (typeof environmentTypeOptions)[number]['value'];
export type EnvironmentStatus = (typeof environmentStatusOptions)[number]['value'];
export type ConnectorCategory = (typeof connectorCategoryOptions)[number]['value'];
export type GovernanceReviewResult = (typeof governanceReviewResultOptions)[number]['value'];
export type ApplicationSort = 'created-desc' | 'updated-desc' | 'name-asc';

export type ApplicationEnvironment = {
  id: string;
  type: EnvironmentType;
  url: string | null;
  status: EnvironmentStatus;
  notes?: string;
  createdAt: string;
};

export type ApplicationConnector = {
  id: string;
  name: string;
  category: ConnectorCategory;
  environmentId: string | null;
  handlesSensitiveData: boolean;
  notes?: string;
  createdAt: string;
};

export type GovernanceReview = {
  id: string;
  reviewedAt: string;
  reviewer: string;
  result: GovernanceReviewResult;
  nextReviewAt: string;
  issues: string[];
  notes?: string;
  isOverdue: boolean;
  createdAt: string;
};

export type Application = {
  id: string;
  internalCode: string;
  name: string;
  description?: string;
  platform: ApplicationPlatform;
  team: string;
  owner: string | null;
  status: ApplicationStatus;
  criticality: ApplicationCriticality;
  environments: ApplicationEnvironment[];
  connectors: ApplicationConnector[];
  governanceReviews: GovernanceReview[];
  createdAt: string;
  updatedAt: string;
};

export type CreateApplicationPayload = Omit<
  Application,
  'id' | 'environments' | 'connectors' | 'governanceReviews' | 'createdAt' | 'updatedAt'
>;

export type CreateEnvironmentPayload = {
  type: EnvironmentType;
  url: string;
  status: EnvironmentStatus;
  notes: string;
};

export type CreateConnectorPayload = {
  name: string;
  category: ConnectorCategory;
  environmentId: string;
  handlesSensitiveData: boolean;
  notes: string;
};

export type CreateGovernanceReviewPayload = {
  reviewedAt: string;
  reviewer: string;
  result: GovernanceReviewResult;
  nextReviewAt: string;
  issues: string[];
  notes: string;
};

export type ApplicationVersion = {
  id: string;
  applicationId: string;
  version: string;
  releasedAt: string;
  createdBy: string;
  summary: string;
  snapshot: {
    internalCode: string;
    name: string;
    platform: ApplicationPlatform;
    team: string;
    owner: string | null;
    status: ApplicationStatus;
    criticality: ApplicationCriticality;
    environments: Array<Pick<ApplicationEnvironment, 'id' | 'type' | 'status' | 'url'>>;
    connectors: Array<Pick<
      ApplicationConnector,
      'id' | 'name' | 'category' | 'environmentId' | 'handlesSensitiveData'
    >>;
    capturedAt: string;
  };
  createdAt: string;
};

export type CreateApplicationVersionPayload = {
  version: string;
  releasedAt: string;
  createdBy: string;
  summary: string;
};

export type Dashboard = {
  summary: {
    totalApplications: number;
    productionApplications: number;
    highCriticalityApplications: number;
    pendingReviews: number;
    sensitiveConnectors: number;
    applicationsNeedingAttention: number;
  };
  byPlatform: Array<{ key: ApplicationPlatform; count: number }>;
  byStatus: Array<{ key: ApplicationStatus; count: number }>;
  topConnectors: Array<{ name: string; count: number }>;
  attentionApplications: Array<{
    id: string;
    internalCode: string;
    name: string;
    level: 'medium' | 'high';
    reasons: string[];
  }>;
};

export type ApplicationFilters = {
  search: string;
  platform: '' | ApplicationPlatform;
  status: '' | ApplicationStatus;
  criticality: '' | ApplicationCriticality;
  team: string;
  environment: '' | EnvironmentType;
  connector: string;
  sort: ApplicationSort;
};

export function findOptionLabel(
  options: readonly { value: string; label: string }[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}
