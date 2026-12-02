import { Schema, model } from 'mongoose';

import { AdStatus } from '../enums/ad-status.enum';
import { Currency } from '../enums/currency.enum';

const adSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    seller: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    contactPhone: {
      type: String,
      trim: true,
      maxlength: 16,
      required: false,
    },
    brand: {
      type: Schema.Types.ObjectId,
      ref: 'Brand',
      required: true,
    },
    model: {
      type: Schema.Types.ObjectId,
      ref: 'CarModel',
      required: true,
    },
    locationRegion: {
      type: String,
      required: true,
      trim: true,
    },
    locationCity: {
      type: String,
      required: true,
      trim: true,
    },
    priceValue: {
      type: Number,
      required: true,
      min: 0,
    },
    priceCurrency: {
      type: String,
      enum: Object.values(Currency),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(AdStatus),
      default: AdStatus.ACTIVE,
    },
    profanityCheckAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalViews: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

export const AdModel = model('Ad', adSchema);
