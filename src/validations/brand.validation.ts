import Joi from 'joi';

export const createBrandSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  country: Joi.string().trim().min(2).max(50).optional(),
});

export const createCarModelSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
});

export const requestMissingBrandSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  comment: Joi.string().trim().max(500).optional(),
});

export const requestMissingModelSchema = requestMissingBrandSchema;
