import type { ErrorRequestHandler } from 'express';
import { MongoServerError } from 'mongodb';

import { ApplicationValidationError } from '../validation/application.ts';

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof ApplicationValidationError) {
    response.status(400).json({
      error: error.message,
      fields: error.fields,
    });
    return;
  }

  if (error instanceof MongoServerError && error.code === 11000) {
    response.status(409).json({
      error: 'Já existe uma aplicação com esse código interno.',
      fields: {
        internalCode: 'Escolha um código interno diferente.',
      },
    });
    return;
  }

  console.error('Erro não tratado na API:', error);
  response.status(500).json({ error: 'Erro interno da aplicação.' });
};
