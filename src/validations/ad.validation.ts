import Joi from 'joi';
import { Currency } from '../enums/currency.enum';

const objectId = Joi.string()
  .pattern(/^[0-9a-fA-F]{24}$/)
  .required();

const contactPhone = Joi.string()
  .trim()
  .pattern(/^\+[1-9]\d{7,14}$/);

export const createAdSchema = Joi.object({
  title: Joi.string().trim().min(5).max(200).required(),

  description: Joi.string().trim().min(10).max(5000).required(),

  contactPhone: contactPhone.required(),

  brandId: objectId,
  modelId: objectId,

  locationRegion: Joi.string().trim().min(2).max(100).required(),

  locationCity: Joi.string().trim().min(2).max(100).required(),

  priceValue: Joi.number().positive().required(),

  priceCurrency: Joi.string()
    .valid(Currency.USD, Currency.EUR, Currency.UAH)
    .required(),
});

export const updateAdTextSchema = Joi.object({
  title: Joi.string().trim().min(5).max(200),

  description: Joi.string().trim().min(10).max(5000),

  contactPhone,
}).or('title', 'description', 'contactPhone');
