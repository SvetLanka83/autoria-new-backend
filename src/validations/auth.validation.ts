import Joi from 'joi';

import { UserRole } from '../enums/role.enum';

export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(50).required(),
  name: Joi.string().min(2).max(50).required(),
  role: Joi.string().valid(UserRole.BUYER, UserRole.SELLER).optional(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(50).required(),
});
