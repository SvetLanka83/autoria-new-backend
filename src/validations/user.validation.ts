import Joi from 'joi';

export const purchasePremiumSchema = Joi.object({
  simulateSuccess: Joi.boolean().strict().required(),
});

export const updateBlockedStatusSchema = Joi.object({
  isBlocked: Joi.boolean().strict().required(),
});
