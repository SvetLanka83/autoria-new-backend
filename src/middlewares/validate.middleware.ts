import type { Request, Response, NextFunction } from 'express';
import type Joi from 'joi';
import { Types } from 'mongoose';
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

// Validate MongoDB ObjectId in route parameters.
export const validateObjectId =
  (paramName: string = 'id') =>
  (req: Request, _res: Response, next: NextFunction) => {
    const id = req.params[paramName];

    if (typeof id !== 'string' || !Types.ObjectId.isValid(id)) {
      return next(ApiError.badRequest(`Invalid ${paramName} format`));
    }

    next();
  };

export const validateQuery =
  (schema: Joi.ObjectSchema) =>
  (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const message = error.details.map((d) => d.message).join('; ');

      return next(ApiError.badRequest(`Validation error: ${message}`));
    }

    res.locals.validatedQuery = value;

    next();
  };
