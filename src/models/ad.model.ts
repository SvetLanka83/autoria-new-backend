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

    // Current price.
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

    // Original price at the time of publication.
    originalPriceValue: {
      type: Number,
      required: true,
      min: 0,
      immutable: true,
    },
    originalPriceCurrency: {
      type: String,
      enum: Object.values(Currency),
      required: true,
      immutable: true,
    },

    // Exchange rates at the time of publication.
    originalExchangeRates: {
      type: new Schema(
        {
          USD: {
            type: Number,
            required: true,
            min: Number.EPSILON,
          },
          EUR: {
            type: Number,
            required: true,
            min: Number.EPSILON,
          },
          UAH: {
            type: Number,
            required: true,
            min: Number.EPSILON,
          },
        },
        { _id: false },
      ),
      required: true,
      immutable: true,
    },
    originalExchangeRateDate: {
      type: String,
      required: true,
      immutable: true,
    },
    originalExchangeRateSource: {
      type: String,
      required: true,
      immutable: true,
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

// Indexes for frequently used ad queries.
adSchema.index({ status: 1, createdAt: -1, _id: -1 });
adSchema.index({ seller: 1, status: 1 });
adSchema.index({ seller: 1, createdAt: -1 });
adSchema.index({ brand: 1, model: 1, status: 1, locationRegion: 1 });
adSchema.index({ status: 1, locationRegion: 1 });
adSchema.index({ status: 1, priceCurrency: 1, priceValue: 1 });

export const AdModel = model('Ad', adSchema);
