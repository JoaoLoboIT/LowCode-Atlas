import { closeDatabase } from '../database/mongo.ts';
import { ensureDatabaseStructure } from '../database/setup.ts';

try {
  await ensureDatabaseStructure();
  console.log('Coleção applications, validações e índices preparados.');
} finally {
  await closeDatabase();
}
