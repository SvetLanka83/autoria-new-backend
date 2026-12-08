import express from 'express';
import cors from 'cors';
import { json } from 'express';

import { apiRouter } from './routers/api.router';
import { errorMiddleware } from './middlewares/error.middleware';
import { config } from './configs/config';
import { connectToDatabase } from './configs/db';
import { ApiError } from './errors/api-error';

const app = express();

app.use(cors());
app.use(json());

// All API routes are mounted under /api prefix
app.use('/api', apiRouter);

// Handle unknown routes
app.use((_req, _res, next) => {
  next(ApiError.notFound('Route not found'));
});

// Global error handler
app.use(errorMiddleware);

const start = async () => {
  await connectToDatabase();

  app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
  });
};

start();
