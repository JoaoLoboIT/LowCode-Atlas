export const applicationPlatforms = [
  'power-platform',
  'sydle-one',
  'outsystems',
  'mendix',
  'other',
] as const;

export const applicationStatuses = [
  'development',
  'production',
  'inactive',
  'archived',
] as const;

export const applicationCriticalities = ['low', 'medium', 'high'] as const;

export const environmentTypes = [
  'development',
  'test',
  'staging',
  'production',
] as const;

export const environmentStatuses = ['active', 'inactive'] as const;

export const connectorCategories = [
  'database',
  'api',
  'file-storage',
  'productivity',
  'messaging',
  'custom',
] as const;

export type ApplicationPlatform = (typeof applicationPlatforms)[number];
export type ApplicationStatus = (typeof applicationStatuses)[number];
export type ApplicationCriticality = (typeof applicationCriticalities)[number];
export type EnvironmentType = (typeof environmentTypes)[number];
export type EnvironmentStatus = (typeof environmentStatuses)[number];
export type ConnectorCategory = (typeof connectorCategories)[number];

export type CreateEnvironmentInput = {
  type: EnvironmentType;
  url: string | null;
  status: EnvironmentStatus;
  notes?: string;
};

export type ApplicationEnvironmentView = CreateEnvironmentInput & {
  id: string;
  createdAt: string;
};

export type CreateConnectorInput = {
  name: string;
  category: ConnectorCategory;
  environmentId: string | null;
  handlesSensitiveData: boolean;
  notes?: string;
};

export type ApplicationConnectorView = CreateConnectorInput & {
  id: string;
  createdAt: string;
};

export type CreateApplicationInput = {
  internalCode: string;
  name: string;
  description?: string;
  platform: ApplicationPlatform;
  team: string;
  owner: string | null;
  status: ApplicationStatus;
  criticality: ApplicationCriticality;
};

export type ApplicationView = CreateApplicationInput & {
  id: string;
  environments: ApplicationEnvironmentView[];
  connectors: ApplicationConnectorView[];
  createdAt: string;
  updatedAt: string;
};

export type ApplicationFilters = {
  search?: string;
  platform?: ApplicationPlatform;
  status?: ApplicationStatus;
};
