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

export type ApplicationPlatform = (typeof platformOptions)[number]['value'];
export type ApplicationStatus = (typeof statusOptions)[number]['value'];
export type ApplicationCriticality = (typeof criticalityOptions)[number]['value'];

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
  createdAt: string;
  updatedAt: string;
};

export type CreateApplicationPayload = Omit<Application, 'id' | 'createdAt' | 'updatedAt'>;

export type ApplicationFilters = {
  search: string;
  platform: '' | ApplicationPlatform;
  status: '' | ApplicationStatus;
};

export function findOptionLabel(
  options: readonly { value: string; label: string }[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}
