import Joi from 'joi';

export const purchasePremiumSchema = Joi.object({
  simulateSuccess: Joi.boolean().strict().required(),
});
