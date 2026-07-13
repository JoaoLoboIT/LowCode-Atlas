function readPort(value: string | undefined): number {
  const port = Number(value ?? 3000);

  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error('PORT deve ser um número inteiro entre 1 e 65535.');
  }

  return port;
}

export const environment = Object.freeze({
  port: readPort(process.env.PORT),
  mongodbUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017',
  mongodbDatabase:
    process.env.MONGODB_DATABASE ??
    (process.env.NODE_ENV === 'test' ? 'lowcode_atlas_test' : 'lowcode_atlas'),
});
