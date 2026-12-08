import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../errors/api-error';

// Centralized error handling for all API routes.
const errorMiddleware = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  console.error('Error:', err);

  if (err instanceof ApiError) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON body',
    });
  }

  // Handle invalid MongoDB ObjectId values.
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format',
    });
  }

  // Handle duplicate MongoDB records.
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Record already exists',
    });
  }

  return res.status(500).json({
    success: false,
    message: 'Unexpected server error',
  });
};

export { errorMiddleware };
