import Joi from 'joi';
import { Currency } from '../enums/currency.enum';

const objectId = Joi.string().pattern(/^[0-9a-fA-F]{24}$/);

const contactPhone = Joi.string()
  .trim()
  .pattern(/^\+[1-9]\d{7,14}$/);

export const createAdSchema = Joi.object({
  title: Joi.string().trim().min(5).max(200).required(),

  description: Joi.string().trim().min(10).max(5000).required(),

  contactPhone: contactPhone.required(),

  brandId: objectId.required(),
  modelId: objectId.required(),

  locationRegion: Joi.string().trim().min(2).max(100).required(),

  locationCity: Joi.string().trim().min(2).max(100).required(),

  priceValue: Joi.number().positive().required(),

  priceCurrency: Joi.string()
    .valid(Currency.USD, Currency.EUR, Currency.UAH)
    .required(),
});

export const updateAdSchema = Joi.object({
  title: Joi.string().trim().min(5).max(200),

  description: Joi.string().trim().min(10).max(5000),

  contactPhone,

  brandId: objectId,
  modelId: objectId,

  locationRegion: Joi.string().trim().min(2).max(100),

  locationCity: Joi.string().trim().min(2).max(100),

  priceValue: Joi.number().positive(),

  priceCurrency: Joi.string().valid(Currency.USD, Currency.EUR, Currency.UAH),
}).or(
  'title',
  'description',
  'contactPhone',
  'brandId',
  'modelId',
  'locationRegion',
  'locationCity',
  'priceValue',
  'priceCurrency',
);

export const adQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  brandId: objectId,

  modelId: objectId,

  region: Joi.string().trim().min(2).max(100),

  minPrice: Joi.number().min(0),

  maxPrice: Joi.number()
    .positive()
    .when('minPrice', {
      is: Joi.exist(),
      then: Joi.number().min(Joi.ref('minPrice')),
    }),

  search: Joi.string().trim().min(1).max(200),
});
