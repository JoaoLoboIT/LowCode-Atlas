import type { ObjectId } from 'mongodb';

import type {
  ApplicationPlatform,
  ApplicationStatus,
  GovernanceReviewResult,
} from '../domain/application.ts';
import type { DashboardAttentionItem, DashboardView } from '../domain/dashboard.ts';
import { getDatabase } from '../database/mongo.ts';
import { ensureDatabaseStructure } from '../database/setup.ts';

type DashboardFacet = {
  summary: Array<{
    totalApplications: number;
    productionApplications: number;
    highCriticalityApplications: number;
    sensitiveConnectors: number;
  }>;
  byPlatform: Array<{ _id: ApplicationPlatform; count: number }>;
  byStatus: Array<{ _id: ApplicationStatus; count: number }>;
  topConnectors: Array<{ _id: string; name: string; count: number }>;
};

type AttentionDocument = {
  _id: ObjectId;
  internalCode: string;
  name: string;
  connectors?: Array<{ handlesSensitiveData: boolean; notes?: string }>;
  governanceReviews?: Array<{
    reviewedAt: Date;
    result: GovernanceReviewResult;
    nextReviewAt: Date;
    createdAt: Date;
  }>;
};

export async function getDashboard(): Promise<DashboardView> {
  await ensureDatabaseStructure();
  const database = await getDatabase();
  const collection = database.collection('applications');

  const [facets] = await collection.aggregate<DashboardFacet>([
    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,
              totalApplications: { $sum: 1 },
              productionApplications: {
                $sum: { $cond: [{ $eq: ['$status', 'production'] }, 1, 0] },
              },
              highCriticalityApplications: {
                $sum: { $cond: [{ $eq: ['$criticality', 'high'] }, 1, 0] },
              },
              sensitiveConnectors: {
                $sum: {
                  $size: {
                    $filter: {
                      input: { $ifNull: ['$connectors', []] },
                      as: 'connector',
                      cond: '$$connector.handlesSensitiveData',
                    },
                  },
                },
              },
            },
          },
        ],
        byPlatform: [
          { $group: { _id: '$platform', count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
        ],
        byStatus: [
          { $group: { _id: '$status', count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
        ],
        topConnectors: [
          { $unwind: '$connectors' },
          {
            $group: {
              _id: '$connectors.key',
              name: { $first: '$connectors.name' },
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1, name: 1 } },
          { $limit: 5 },
        ],
      },
    },
  ]).toArray();

  const attentionDocuments = await collection.find<AttentionDocument>(
    {},
    {
      projection: {
        internalCode: 1,
        name: 1,
        connectors: 1,
        governanceReviews: 1,
      },
    },
  ).toArray();

  const attentionApplications = attentionDocuments
    .map(toAttentionItem)
    .filter((item): item is DashboardAttentionItem => item !== null)
    .sort((left, right) => {
      if (left.level !== right.level) return left.level === 'high' ? -1 : 1;
      return left.name.localeCompare(right.name, 'pt-BR');
    });
  const pendingReviews = attentionDocuments.filter(hasPendingReview).length;
  const summary = facets?.summary[0];

  return {
    summary: {
      totalApplications: summary?.totalApplications ?? 0,
      productionApplications: summary?.productionApplications ?? 0,
      highCriticalityApplications: summary?.highCriticalityApplications ?? 0,
      pendingReviews,
      sensitiveConnectors: summary?.sensitiveConnectors ?? 0,
      applicationsNeedingAttention: attentionApplications.length,
    },
    byPlatform: (facets?.byPlatform ?? []).map((item) => ({ key: item._id, count: item.count })),
    byStatus: (facets?.byStatus ?? []).map((item) => ({ key: item._id, count: item.count })),
    topConnectors: (facets?.topConnectors ?? []).map((item) => ({
      name: item.name,
      count: item.count,
    })),
    attentionApplications: attentionApplications.slice(0, 6),
  };
}

function latestReview(document: AttentionDocument) {
  return [...(document.governanceReviews ?? [])].sort((left, right) => (
    right.reviewedAt.getTime() - left.reviewedAt.getTime()
    || right.createdAt.getTime() - left.createdAt.getTime()
  ))[0];
}

function hasPendingReview(document: AttentionDocument): boolean {
  const review = latestReview(document);
  if (!review) return true;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return review.nextReviewAt < today || review.result === 'action-required';
}

function toAttentionItem(document: AttentionDocument): DashboardAttentionItem | null {
  const highReasons: string[] = [];
  const mediumReasons: string[] = [];
  const review = latestReview(document);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (!review) mediumReasons.push('Sem revisão de governança');
  if (review?.nextReviewAt && review.nextReviewAt < today) highReasons.push('Revisão vencida');
  if (review?.result === 'action-required') highReasons.push('Revisão exige ação');

  const sensitiveConnectors = (document.connectors ?? []).filter(
    (connector) => connector.handlesSensitiveData,
  );
  if (sensitiveConnectors.some((connector) => !connector.notes?.trim())) {
    highReasons.push('Conector sensível sem justificativa');
  } else if (sensitiveConnectors.length > 0) {
    mediumReasons.push('Utiliza conector sensível');
  }

  const reasons = [...highReasons, ...mediumReasons];
  if (reasons.length === 0) return null;
  return {
    id: document._id.toHexString(),
    internalCode: document.internalCode,
    name: document.name,
    level: highReasons.length > 0 ? 'high' : 'medium',
    reasons,
  };
}
