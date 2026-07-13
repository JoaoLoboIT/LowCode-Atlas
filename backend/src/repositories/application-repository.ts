import {
  type Filter,
  type ObjectId,
  type WithId,
} from 'mongodb';

import type {
  ApplicationFilters,
  ApplicationView,
  CreateApplicationInput,
} from '../domain/application.ts';
import { ensureDatabaseStructure } from '../database/setup.ts';
import { getDatabase } from '../database/mongo.ts';

type ApplicationDocument = CreateApplicationInput & {
  _id?: ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

function escapeRegularExpression(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toView(document: WithId<ApplicationDocument>): ApplicationView {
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

  if (filters.search) {
    const expression = new RegExp(escapeRegularExpression(filters.search), 'i');
    query.$or = [
      { internalCode: expression },
      { name: expression },
      { team: expression },
      { owner: expression },
    ];
  }

  const documents = await collection
    .find(query)
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  return documents.map(toView);
}
