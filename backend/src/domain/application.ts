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

export type ApplicationPlatform = (typeof applicationPlatforms)[number];
export type ApplicationStatus = (typeof applicationStatuses)[number];
export type ApplicationCriticality = (typeof applicationCriticalities)[number];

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
  createdAt: string;
  updatedAt: string;
};

export type ApplicationFilters = {
  search?: string;
  platform?: ApplicationPlatform;
  status?: ApplicationStatus;
};
