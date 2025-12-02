import Joi from 'joi';
import { Currency } from '../enums/currency.enum';

/**
 * Schema for creating a new ad.
 */
export const createAdSchema = Joi.object({
  title: Joi.string().trim().min(5).max(200).required(),
  description: Joi.string().trim().min(10).max(5000).required(),

  brandId: Joi.string().required(), // Mongo ObjectId as string
  modelId: Joi.string().required(),

  locationRegion: Joi.string().trim().min(2).max(100).required(),
  locationCity: Joi.string().trim().min(2).max(100).required(),

  priceValue: Joi.number().min(0).required(),
  priceCurrency: Joi.string()
    .valid(Currency.USD, Currency.EUR, Currency.UAH)
    .required(),
});

/**
 * Schema for updating ad text (title/description only).
 * At least one of them must be present.
 */
export const updateAdTextSchema = Joi.object({
  title: Joi.string().trim().min(5).max(200).optional(),
  description: Joi.string().trim().min(10).max(5000).optional(),
}).or('title', 'description'); // require at least one field
