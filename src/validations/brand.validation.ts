import Joi from 'joi';

/**
 * Schema for creating/updating a single brand.
 */
export const createBrandSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  country: Joi.string().trim().min(2).max(50).optional(),
});
