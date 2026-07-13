import { closeDatabase } from '../database/mongo.ts';
import { seedDemoData } from '../database/seed.ts';

try {
  const result = await seedDemoData();
  console.log([
    'Dados fictícios preparados com sucesso.',
    `Aplicações inseridas: ${result.applicationsInserted}.`,
    `Aplicações preservadas: ${result.applicationsPreserved}.`,
    `Versões inseridas: ${result.versionsInserted}.`,
  ].join(' '));
} finally {
  await closeDatabase();
}
