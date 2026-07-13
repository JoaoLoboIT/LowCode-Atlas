import { createApp } from './app.ts';
import { environment } from './config/environment.ts';
import { closeDatabase } from './database/mongo.ts';

const app = createApp();
const server = app.listen(environment.port, '127.0.0.1', () => {
  console.log(`LowCode Atlas API em http://127.0.0.1:${environment.port}`);
});

async function shutdown(signal: string) {
  console.log(`Encerrando API após ${signal}...`);

  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
