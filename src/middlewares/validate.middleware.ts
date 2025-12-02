import type { Request, Response, NextFunction } from 'express';
import type Joi from 'joi';
import { ApiError } from '../errors/api-error';

/**
 * Generic middleware factory for validating req.body with Joi schema.
 * You can later extend it for params/query if needed.
 */
export const validateBody =
  (schema: Joi.ObjectSchema) =>
  (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // collect all errors
      stripUnknown: true, // remove unknown fields
    });

    if (error) {
      const message = error.details.map((d) => d.message).join('; ');
      return next(ApiError.badRequest(`Validation error: ${message}`));
    }

    // override body with validated/cleaned value
    req.body = value;
    next();
  };
