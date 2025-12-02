import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../errors/api-error';

const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error('Error:', err);

  if (err instanceof ApiError) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: err?.message || 'Unexpected server error',
  });
};

export { errorMiddleware };
