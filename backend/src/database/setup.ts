import type { Document } from 'mongodb';

import {
  applicationCriticalities,
  applicationPlatforms,
  applicationStatuses,
} from '../domain/application.ts';
import { getDatabase } from './mongo.ts';

const applicationsCollection = 'applications';
let setupPromise: Promise<void> | undefined;

const applicationValidator: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: [
      'internalCode',
      'name',
      'platform',
      'team',
      'owner',
      'status',
      'criticality',
      'createdAt',
      'updatedAt',
    ],
    properties: {
      internalCode: { bsonType: 'string', minLength: 3, maxLength: 30 },
      name: { bsonType: 'string', minLength: 3, maxLength: 100 },
      description: { bsonType: 'string', maxLength: 500 },
      platform: { enum: [...applicationPlatforms] },
      team: { bsonType: 'string', minLength: 2, maxLength: 80 },
      owner: { bsonType: ['string', 'null'] },
      status: { enum: [...applicationStatuses] },
      criticality: { enum: [...applicationCriticalities] },
      createdAt: { bsonType: 'date' },
      updatedAt: { bsonType: 'date' },
    },
  },
};

async function applyDatabaseStructure(): Promise<void> {
  const database = await getDatabase();
  const exists = await database.listCollections({ name: applicationsCollection }).hasNext();

  if (exists) {
    await database.command({
      collMod: applicationsCollection,
      validator: applicationValidator,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  } else {
    await database.createCollection(applicationsCollection, {
      validator: applicationValidator,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  }

  const collection = database.collection(applicationsCollection);
  await collection.createIndexes([
    {
      key: { internalCode: 1 },
      name: 'uq_applications_internal_code',
      unique: true,
    },
    {
      key: { platform: 1, status: 1 },
      name: 'idx_applications_platform_status',
    },
    {
      key: { team: 1 },
      name: 'idx_applications_team',
    },
  ]);
}

export function ensureDatabaseStructure(): Promise<void> {
  setupPromise ??= applyDatabaseStructure();
  return setupPromise;
}

export function resetDatabaseSetupForTests(): void {
  setupPromise = undefined;
}
