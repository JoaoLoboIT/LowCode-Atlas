import { closeDatabase } from '../database/mongo.ts';
import { ensureDatabaseStructure } from '../database/setup.ts';

try {
  await ensureDatabaseStructure();
  console.log('Coleções applications e application_versions, validações e índices preparados.');
} finally {
  await closeDatabase();
}
