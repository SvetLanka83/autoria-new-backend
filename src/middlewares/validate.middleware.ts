import type { Request, Response, NextFunction } from 'express';
import type Joi from 'joi';
import { ApiError } from '../errors/api-error';

export const validateBody =
  (schema: Joi.ObjectSchema) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Collect all validation errors.
      stripUnknown: true, // Remove unknown fields.
    });

    if (error) {
      const message = error.details.map((d) => d.message).join('; ');
      return next(ApiError.badRequest(`Validation error: ${message}`));
    }

    req.body = value;
    next();
  };
