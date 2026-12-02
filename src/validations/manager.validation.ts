import Joi from 'joi';

import { AdStatus } from '../enums/ad-status.enum';

export const updateAdStatusSchema = Joi.object({
  status: Joi.string().valid(AdStatus.ACTIVE, AdStatus.INACTIVE).required(),
});
