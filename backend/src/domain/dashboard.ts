import type { ApplicationPlatform, ApplicationStatus } from './application.ts';

export type DashboardDistributionItem<T extends string> = {
  key: T;
  count: number;
};

export type DashboardAttentionItem = {
  id: string;
  internalCode: string;
  name: string;
  level: 'medium' | 'high';
  reasons: string[];
};

export type DashboardView = {
  summary: {
    totalApplications: number;
    productionApplications: number;
    highCriticalityApplications: number;
    pendingReviews: number;
    sensitiveConnectors: number;
    applicationsNeedingAttention: number;
  };
  byPlatform: DashboardDistributionItem<ApplicationPlatform>[];
  byStatus: DashboardDistributionItem<ApplicationStatus>[];
  topConnectors: Array<{ name: string; count: number }>;
  attentionApplications: DashboardAttentionItem[];
};
