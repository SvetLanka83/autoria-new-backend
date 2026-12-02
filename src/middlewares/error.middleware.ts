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

  return res.status(500).json({
    success: false,
    message: err?.message || 'Unexpected server error',
  });
};

export { errorMiddleware };
