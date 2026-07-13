import {
  ObjectId,
  type Filter,
  type Sort,
  type WithId,
} from 'mongodb';

import type {
  ApplicationFilters,
  ApplicationView,
  CreateApplicationInput,
  CreateConnectorInput,
  CreateEnvironmentInput,
  CreateGovernanceReviewInput,
} from '../domain/application.ts';
import { ensureDatabaseStructure } from '../database/setup.ts';
import { getDatabase } from '../database/mongo.ts';

type ApplicationEnvironmentDocument = CreateEnvironmentInput & {
  _id: ObjectId;
  createdAt: Date;
};

type ApplicationConnectorDocument = Omit<CreateConnectorInput, 'environmentId'> & {
  _id: ObjectId;
  key: string;
  environmentId: ObjectId | null;
  createdAt: Date;
};

type GovernanceReviewDocument = CreateGovernanceReviewInput & {
  _id: ObjectId;
  createdAt: Date;
};

type ApplicationDocument = CreateApplicationInput & {
  _id?: ObjectId;
  environments: ApplicationEnvironmentDocument[];
  connectors: ApplicationConnectorDocument[];
  governanceReviews: GovernanceReviewDocument[];
  createdAt: Date;
  updatedAt: Date;
};

export type AddEnvironmentResult =
  | { status: 'created'; application: ApplicationView }
  | { status: 'duplicate' }
  | { status: 'not-found' };

export type AddConnectorResult =
  | { status: 'created'; application: ApplicationView }
  | { status: 'duplicate' }
  | { status: 'invalid-environment' }
  | { status: 'not-found' };

export type AddGovernanceReviewResult =
  | { status: 'created'; application: ApplicationView }
  | { status: 'not-found' };

export type UpdateApplicationResult =
  | { status: 'updated'; application: ApplicationView }
  | { status: 'not-found' };

function escapeRegularExpression(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toView(document: WithId<ApplicationDocument>): ApplicationView {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  return {
    id: document._id.toHexString(),
    internalCode: document.internalCode,
    name: document.name,
    ...(document.description ? { description: document.description } : {}),
    platform: document.platform,
    team: document.team,
    owner: document.owner,
    status: document.status,
    criticality: document.criticality,
    environments: (document.environments ?? []).map((environment) => ({
      id: environment._id.toHexString(),
      type: environment.type,
      url: environment.url,
      status: environment.status,
      ...(environment.notes ? { notes: environment.notes } : {}),
      createdAt: environment.createdAt.toISOString(),
    })),
    connectors: (document.connectors ?? []).map((connector) => ({
      id: connector._id.toHexString(),
      name: connector.name,
      category: connector.category,
      environmentId: connector.environmentId?.toHexString() ?? null,
      handlesSensitiveData: connector.handlesSensitiveData,
      ...(connector.notes ? { notes: connector.notes } : {}),
      createdAt: connector.createdAt.toISOString(),
    })),
    governanceReviews: [...(document.governanceReviews ?? [])]
      .sort((left, right) => (
        right.reviewedAt.getTime() - left.reviewedAt.getTime()
        || right.createdAt.getTime() - left.createdAt.getTime()
      ))
      .map((review) => ({
        id: review._id.toHexString(),
        reviewedAt: review.reviewedAt.toISOString(),
        reviewer: review.reviewer,
        result: review.result,
        nextReviewAt: review.nextReviewAt.toISOString(),
        issues: review.issues,
        ...(review.notes ? { notes: review.notes } : {}),
        isOverdue: review.nextReviewAt < today,
        createdAt: review.createdAt.toISOString(),
      })),
    createdAt: document.createdAt.toISOString(),
    updatedAt: document.updatedAt.toISOString(),
  };
}

async function getCollection() {
  await ensureDatabaseStructure();
  const database = await getDatabase();
  return database.collection<ApplicationDocument>('applications');
}

export async function insertApplication(input: CreateApplicationInput): Promise<ApplicationView> {
  const collection = await getCollection();
  const now = new Date();
  const document = {
    ...input,
    environments: [],
    connectors: [],
    governanceReviews: [],
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(document);
  return toView({ ...document, _id: result.insertedId });
}

export async function findApplications(filters: ApplicationFilters): Promise<ApplicationView[]> {
  const collection = await getCollection();
  const query: Filter<ApplicationDocument> = {};

  if (filters.platform) query.platform = filters.platform;
  if (filters.status) query.status = filters.status;
  if (filters.criticality) query.criticality = filters.criticality;
  if (filters.environment) query['environments.type'] = filters.environment;
  if (filters.team) query.team = new RegExp(escapeRegularExpression(filters.team), 'i');
  if (filters.connector) {
    query['connectors.name'] = new RegExp(escapeRegularExpression(filters.connector), 'i');
  }

  if (filters.search) {
    const expression = new RegExp(escapeRegularExpression(filters.search), 'i');
    query.$or = [
      { internalCode: expression },
      { name: expression },
      { team: expression },
      { owner: expression },
      { 'connectors.name': expression },
    ];
  }

  const sort: Sort = filters.sort === 'name-asc'
    ? { name: 1 }
    : filters.sort === 'updated-desc'
      ? { updatedAt: -1, name: 1 }
      : { createdAt: -1, name: 1 };

  const documents = await collection
    .find(query)
    .collation({ locale: 'pt', strength: 1 })
    .sort(sort)
    .limit(100)
    .toArray();

  return documents.map(toView);
}

export async function updateApplication(
  applicationId: string,
  input: CreateApplicationInput,
): Promise<UpdateApplicationResult> {
  if (!ObjectId.isValid(applicationId)) return { status: 'not-found' };

  const collection = await getCollection();
  const updatedAt = new Date();
  const updated = await collection.findOneAndUpdate(
    { _id: new ObjectId(applicationId) },
    {
      $set: {
        internalCode: input.internalCode,
        name: input.name,
        platform: input.platform,
        team: input.team,
        owner: input.owner,
        status: input.status,
        criticality: input.criticality,
        updatedAt,
        ...(input.description ? { description: input.description } : {}),
      },
      ...(input.description ? {} : { $unset: { description: '' } }),
    },
    { returnDocument: 'after' },
  );

  return updated
    ? { status: 'updated', application: toView(updated) }
    : { status: 'not-found' };
}

export async function findApplicationById(id: string): Promise<ApplicationView | null> {
  if (!ObjectId.isValid(id)) return null;

  const collection = await getCollection();
  const document = await collection.findOne({ _id: new ObjectId(id) });
  return document ? toView(document) : null;
}

export async function addEnvironment(
  applicationId: string,
  input: CreateEnvironmentInput,
): Promise<AddEnvironmentResult> {
  if (!ObjectId.isValid(applicationId)) return { status: 'not-found' };

  const collection = await getCollection();
  const applicationObjectId = new ObjectId(applicationId);
  const now = new Date();
  const environment: ApplicationEnvironmentDocument = {
    ...input,
    _id: new ObjectId(),
    createdAt: now,
  };

  const updated = await collection.findOneAndUpdate(
    {
      _id: applicationObjectId,
      'environments.type': { $ne: input.type },
    },
    {
      $push: { environments: environment },
      $set: { updatedAt: now },
    },
    { returnDocument: 'after' },
  );

  if (updated) return { status: 'created', application: toView(updated) };

  const exists = await collection.countDocuments({ _id: applicationObjectId }, { limit: 1 });
  return exists > 0 ? { status: 'duplicate' } : { status: 'not-found' };
}

export async function addConnector(
  applicationId: string,
  input: CreateConnectorInput,
): Promise<AddConnectorResult> {
  if (!ObjectId.isValid(applicationId)) return { status: 'not-found' };

  const collection = await getCollection();
  const applicationObjectId = new ObjectId(applicationId);
  const environmentObjectId = input.environmentId ? new ObjectId(input.environmentId) : null;
  const now = new Date();
  const key = input.name.toLocaleLowerCase('pt-BR');
  const connector: ApplicationConnectorDocument = {
    _id: new ObjectId(),
    key,
    name: input.name,
    category: input.category,
    environmentId: environmentObjectId,
    handlesSensitiveData: input.handlesSensitiveData,
    ...(input.notes ? { notes: input.notes } : {}),
    createdAt: now,
  };

  const query: Filter<ApplicationDocument> = {
    _id: applicationObjectId,
    connectors: {
      $not: {
        $elemMatch: { key, environmentId: environmentObjectId },
      },
    },
  };
  if (environmentObjectId) query['environments._id'] = environmentObjectId;

  const updated = await collection.findOneAndUpdate(
    query,
    {
      $push: { connectors: connector },
      $set: { updatedAt: now },
    },
    { returnDocument: 'after' },
  );

  if (updated) return { status: 'created', application: toView(updated) };

  const application = await collection.findOne({ _id: applicationObjectId });
  if (!application) return { status: 'not-found' };
  if (
    environmentObjectId
    && !application.environments.some((environment) => environment._id.equals(environmentObjectId))
  ) {
    return { status: 'invalid-environment' };
  }

  return { status: 'duplicate' };
}

export async function addGovernanceReview(
  applicationId: string,
  input: CreateGovernanceReviewInput,
): Promise<AddGovernanceReviewResult> {
  if (!ObjectId.isValid(applicationId)) return { status: 'not-found' };

  const collection = await getCollection();
  const now = new Date();
  const review: GovernanceReviewDocument = {
    ...input,
    _id: new ObjectId(),
    createdAt: now,
  };

  const updated = await collection.findOneAndUpdate(
    { _id: new ObjectId(applicationId) },
    {
      $push: { governanceReviews: review },
      $set: { updatedAt: now },
    },
    { returnDocument: 'after' },
  );

  return updated
    ? { status: 'created', application: toView(updated) }
    : { status: 'not-found' };
}
