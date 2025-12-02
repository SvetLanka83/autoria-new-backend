import Joi from 'joi';

/**
 * Validation schema for user registration.
 */
export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(50).required(),
  name: Joi.string().min(2).max(50).required(),
});

/**
 * Validation schema for user login.
 */
export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(50).required(),
});

/**
 * Validation schema for refresh endpoint.
 */
export const refreshSchema = Joi.object({
  refreshToken: Joi.string().required(),
});
