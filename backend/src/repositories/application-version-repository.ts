import { MongoServerError, ObjectId, type WithId } from 'mongodb';

import type {
  ApplicationCriticality,
  ApplicationPlatform,
  ApplicationStatus,
  ApplicationVersionView,
  ConnectorCategory,
  CreateApplicationVersionInput,
  EnvironmentStatus,
  EnvironmentType,
} from '../domain/application.ts';
import { getDatabase } from '../database/mongo.ts';
import { ensureDatabaseStructure } from '../database/setup.ts';
import { findApplicationById } from './application-repository.ts';

type VersionSnapshotDocument = {
  internalCode: string;
  name: string;
  platform: ApplicationPlatform;
  team: string;
  owner: string | null;
  status: ApplicationStatus;
  criticality: ApplicationCriticality;
  environments: Array<{
    _id: ObjectId;
    type: EnvironmentType;
    status: EnvironmentStatus;
    url: string | null;
  }>;
  connectors: Array<{
    _id: ObjectId;
    name: string;
    category: ConnectorCategory;
    environmentId: ObjectId | null;
    handlesSensitiveData: boolean;
  }>;
  capturedAt: Date;
};

type ApplicationVersionDocument = CreateApplicationVersionInput & {
  _id?: ObjectId;
  applicationId: ObjectId;
  snapshot: VersionSnapshotDocument;
  createdAt: Date;
};

export type InsertVersionResult =
  | { status: 'created'; version: ApplicationVersionView }
  | { status: 'duplicate' }
  | { status: 'not-found' };

export type ListVersionsResult =
  | { status: 'found'; versions: ApplicationVersionView[] }
  | { status: 'not-found' };

async function getCollection() {
  await ensureDatabaseStructure();
  const database = await getDatabase();
  return database.collection<ApplicationVersionDocument>('application_versions');
}

function toView(document: WithId<ApplicationVersionDocument>): ApplicationVersionView {
  return {
    id: document._id.toHexString(),
    applicationId: document.applicationId.toHexString(),
    version: document.version,
    releasedAt: document.releasedAt.toISOString(),
    createdBy: document.createdBy,
    summary: document.summary,
    snapshot: {
      internalCode: document.snapshot.internalCode,
      name: document.snapshot.name,
      platform: document.snapshot.platform,
      team: document.snapshot.team,
      owner: document.snapshot.owner,
      status: document.snapshot.status,
      criticality: document.snapshot.criticality,
      environments: document.snapshot.environments.map((environment) => ({
        id: environment._id.toHexString(),
        type: environment.type,
        status: environment.status,
        url: environment.url,
      })),
      connectors: document.snapshot.connectors.map((connector) => ({
        id: connector._id.toHexString(),
        name: connector.name,
        category: connector.category,
        environmentId: connector.environmentId?.toHexString() ?? null,
        handlesSensitiveData: connector.handlesSensitiveData,
      })),
      capturedAt: document.snapshot.capturedAt.toISOString(),
    },
    createdAt: document.createdAt.toISOString(),
  };
}

export async function insertApplicationVersion(
  applicationId: string,
  input: CreateApplicationVersionInput,
): Promise<InsertVersionResult> {
  const application = await findApplicationById(applicationId);
  if (!application) return { status: 'not-found' };

  const collection = await getCollection();
  const now = new Date();
  const document: ApplicationVersionDocument = {
    ...input,
    applicationId: new ObjectId(application.id),
    snapshot: {
      internalCode: application.internalCode,
      name: application.name,
      platform: application.platform,
      team: application.team,
      owner: application.owner,
      status: application.status,
      criticality: application.criticality,
      environments: application.environments.map((environment) => ({
        _id: new ObjectId(environment.id),
        type: environment.type,
        status: environment.status,
        url: environment.url,
      })),
      connectors: application.connectors.map((connector) => ({
        _id: new ObjectId(connector.id),
        name: connector.name,
        category: connector.category,
        environmentId: connector.environmentId ? new ObjectId(connector.environmentId) : null,
        handlesSensitiveData: connector.handlesSensitiveData,
      })),
      capturedAt: now,
    },
    createdAt: now,
  };

  try {
    const result = await collection.insertOne(document);
    return { status: 'created', version: toView({ ...document, _id: result.insertedId }) };
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return { status: 'duplicate' };
    throw error;
  }
}

export async function listApplicationVersions(applicationId: string): Promise<ListVersionsResult> {
  const application = await findApplicationById(applicationId);
  if (!application) return { status: 'not-found' };

  const collection = await getCollection();
  const versions = await collection
    .find({ applicationId: new ObjectId(applicationId) })
    .sort({ releasedAt: -1, createdAt: -1 })
    .toArray();

  return { status: 'found', versions: versions.map(toView) };
}
