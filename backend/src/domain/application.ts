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

export const governanceReviewResults = [
  'approved',
  'approved-with-notes',
  'action-required',
] as const;

export const applicationSorts = ['created-desc', 'updated-desc', 'name-asc'] as const;

export type ApplicationPlatform = (typeof applicationPlatforms)[number];
export type ApplicationStatus = (typeof applicationStatuses)[number];
export type ApplicationCriticality = (typeof applicationCriticalities)[number];
export type EnvironmentType = (typeof environmentTypes)[number];
export type EnvironmentStatus = (typeof environmentStatuses)[number];
export type ConnectorCategory = (typeof connectorCategories)[number];
export type GovernanceReviewResult = (typeof governanceReviewResults)[number];
export type ApplicationSort = (typeof applicationSorts)[number];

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

export type CreateGovernanceReviewInput = {
  reviewedAt: Date;
  reviewer: string;
  result: GovernanceReviewResult;
  nextReviewAt: Date;
  issues: string[];
  notes?: string;
};

export type GovernanceReviewView = Omit<
  CreateGovernanceReviewInput,
  'reviewedAt' | 'nextReviewAt'
> & {
  id: string;
  reviewedAt: string;
  nextReviewAt: string;
  isOverdue: boolean;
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
  governanceReviews: GovernanceReviewView[];
  createdAt: string;
  updatedAt: string;
};

export type ApplicationFilters = {
  search?: string;
  platform?: ApplicationPlatform;
  status?: ApplicationStatus;
  criticality?: ApplicationCriticality;
  team?: string;
  environment?: EnvironmentType;
  connector?: string;
  sort?: ApplicationSort;
};

export type CreateApplicationVersionInput = {
  version: string;
  releasedAt: Date;
  createdBy: string;
  summary: string;
};

export type ApplicationVersionView = {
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
    environments: Array<{
      id: string;
      type: EnvironmentType;
      status: EnvironmentStatus;
      url: string | null;
    }>;
    connectors: Array<{
      id: string;
      name: string;
      category: ConnectorCategory;
      environmentId: string | null;
      handlesSensitiveData: boolean;
    }>;
    capturedAt: string;
  };
  createdAt: string;
};
