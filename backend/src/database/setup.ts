import type { Document } from 'mongodb';

import {
  applicationCriticalities,
  applicationPlatforms,
  applicationStatuses,
  connectorCategories,
  environmentStatuses,
  environmentTypes,
  governanceReviewResults,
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
      'environments',
      'connectors',
      'governanceReviews',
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
      environments: {
        bsonType: 'array',
        maxItems: environmentTypes.length,
        items: {
          bsonType: 'object',
          required: ['_id', 'type', 'url', 'status', 'createdAt'],
          properties: {
            _id: { bsonType: 'objectId' },
            type: { enum: [...environmentTypes] },
            url: { bsonType: ['string', 'null'], maxLength: 300 },
            status: { enum: [...environmentStatuses] },
            notes: { bsonType: 'string', maxLength: 300 },
            createdAt: { bsonType: 'date' },
          },
        },
      },
      connectors: {
        bsonType: 'array',
        items: {
          bsonType: 'object',
          required: [
            '_id',
            'key',
            'name',
            'category',
            'environmentId',
            'handlesSensitiveData',
            'createdAt',
          ],
          properties: {
            _id: { bsonType: 'objectId' },
            key: { bsonType: 'string', minLength: 2, maxLength: 100 },
            name: { bsonType: 'string', minLength: 2, maxLength: 100 },
            category: { enum: [...connectorCategories] },
            environmentId: { bsonType: ['objectId', 'null'] },
            handlesSensitiveData: { bsonType: 'bool' },
            notes: { bsonType: 'string', maxLength: 300 },
            createdAt: { bsonType: 'date' },
          },
        },
      },
      governanceReviews: {
        bsonType: 'array',
        items: {
          bsonType: 'object',
          required: [
            '_id',
            'reviewedAt',
            'reviewer',
            'result',
            'nextReviewAt',
            'issues',
            'createdAt',
          ],
          properties: {
            _id: { bsonType: 'objectId' },
            reviewedAt: { bsonType: 'date' },
            reviewer: { bsonType: 'string', minLength: 3, maxLength: 100 },
            result: { enum: [...governanceReviewResults] },
            nextReviewAt: { bsonType: 'date' },
            issues: {
              bsonType: 'array',
              maxItems: 10,
              items: { bsonType: 'string', minLength: 2, maxLength: 160 },
            },
            notes: { bsonType: 'string', maxLength: 500 },
            createdAt: { bsonType: 'date' },
          },
        },
      },
      createdAt: { bsonType: 'date' },
      updatedAt: { bsonType: 'date' },
    },
  },
};

async function applyDatabaseStructure(): Promise<void> {
  const database = await getDatabase();
  const exists = await database.listCollections({ name: applicationsCollection }).hasNext();

  if (exists) {
    await database.collection(applicationsCollection).updateMany(
      { environments: { $exists: false } },
      { $set: { environments: [] } },
    );
    await database.collection(applicationsCollection).updateMany(
      { connectors: { $exists: false } },
      { $set: { connectors: [] } },
    );
    await database.collection(applicationsCollection).updateMany(
      { governanceReviews: { $exists: false } },
      { $set: { governanceReviews: [] } },
    );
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
