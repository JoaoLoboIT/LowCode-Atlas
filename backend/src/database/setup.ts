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
const applicationVersionsCollection = 'application_versions';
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

const applicationVersionValidator: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: [
      'applicationId',
      'version',
      'releasedAt',
      'createdBy',
      'summary',
      'snapshot',
      'createdAt',
    ],
    properties: {
      applicationId: { bsonType: 'objectId' },
      version: { bsonType: 'string', pattern: '^\\d+\\.\\d+\\.\\d+$' },
      releasedAt: { bsonType: 'date' },
      createdBy: { bsonType: 'string', minLength: 3, maxLength: 100 },
      summary: { bsonType: 'string', minLength: 3, maxLength: 500 },
      snapshot: {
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
          'capturedAt',
        ],
        properties: {
          internalCode: { bsonType: 'string' },
          name: { bsonType: 'string' },
          platform: { enum: [...applicationPlatforms] },
          team: { bsonType: 'string' },
          owner: { bsonType: ['string', 'null'] },
          status: { enum: [...applicationStatuses] },
          criticality: { enum: [...applicationCriticalities] },
          environments: {
            bsonType: 'array',
            items: {
              bsonType: 'object',
              required: ['_id', 'type', 'status', 'url'],
              properties: {
                _id: { bsonType: 'objectId' },
                type: { enum: [...environmentTypes] },
                status: { enum: [...environmentStatuses] },
                url: { bsonType: ['string', 'null'] },
              },
            },
          },
          connectors: {
            bsonType: 'array',
            items: {
              bsonType: 'object',
              required: [
                '_id',
                'name',
                'category',
                'environmentId',
                'handlesSensitiveData',
              ],
              properties: {
                _id: { bsonType: 'objectId' },
                name: { bsonType: 'string' },
                category: { enum: [...connectorCategories] },
                environmentId: { bsonType: ['objectId', 'null'] },
                handlesSensitiveData: { bsonType: 'bool' },
              },
            },
          },
          capturedAt: { bsonType: 'date' },
        },
      },
      createdAt: { bsonType: 'date' },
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

  const versionsExists = await database
    .listCollections({ name: applicationVersionsCollection })
    .hasNext();
  if (versionsExists) {
    await database.command({
      collMod: applicationVersionsCollection,
      validator: applicationVersionValidator,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  } else {
    await database.createCollection(applicationVersionsCollection, {
      validator: applicationVersionValidator,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  }

  await database.collection(applicationVersionsCollection).createIndexes([
    {
      key: { applicationId: 1, version: 1 },
      name: 'uq_application_versions_number',
      unique: true,
    },
    {
      key: { applicationId: 1, releasedAt: -1 },
      name: 'idx_application_versions_history',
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
