import { MongoClient, type Db } from 'mongodb';

import { environment } from '../config/environment.ts';

let client: MongoClient | undefined;
let database: Db | undefined;

export async function getDatabase(): Promise<Db> {
  if (database) return database;

  client = new MongoClient(environment.mongodbUri, {
    appName: 'lowcode-atlas-api',
    serverSelectionTimeoutMS: 3_000,
  });

  await client.connect();
  database = client.db(environment.mongodbDatabase);

  return database;
}

export async function pingDatabase(): Promise<number> {
  const startedAt = performance.now();
  const db = await getDatabase();

  await db.command({ ping: 1 });

  return Math.round(performance.now() - startedAt);
}

export async function closeDatabase(): Promise<void> {
  await client?.close();
  client = undefined;
  database = undefined;
}
