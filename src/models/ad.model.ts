import { Schema, model } from 'mongoose';
import { Currency } from '../enums/currency.enum';
import { AdStatus } from '../enums/ad-status.enum';

// Ad schema describes a single car advertisement on the platform.
const adSchema = new Schema(
  {
    // Basic text information about the ad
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

    // Relations
    seller: {
      // User who created the ad
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    brand: {
      // Car brand (e.g. BMW, TOYOTA)
      type: Schema.Types.ObjectId,
      ref: 'Brand',
      required: true,
    },
    model: {
      // Car model (e.g. X5, CAMRY)
      type: Schema.Types.ObjectId,
      ref: 'CarModel',
      required: true,
    },

    // Location of the car (used for regional statistics)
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

    // ---- PRICE PROVIDED BY THE USER ----
    // This is the price and currency that the seller entered in the form.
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

    // We also store an explicit snapshot of the original price from the user.
    // This makes it clear what the seller actually entered at creation time.
    priceOriginalValue: {
      type: Number,
      required: true,
      min: 0,
    },
    priceOriginalCurrency: {
      type: String,
      enum: Object.values(Currency),
      required: true,
    },

    // ---- PRICE IN ALL THREE CURRENCIES (BASED ON PRIVATBANK RATES) ----
    // According to the requirements, we must calculate prices in USD/EUR/UAH.
    // All values are calculated using the exchange rate at the time of creation.
    priceUSD: {
      type: Number,
      required: true,
      min: 0,
    },
    priceEUR: {
      type: Number,
      required: true,
      min: 0,
    },
    priceUAH: {
      type: Number,
      required: true,
      min: 0,
    },

    // ---- EXCHANGE RATE METADATA ----
    // Here we store information about the rate that was used
    // to calculate the prices above (for transparency and auditing).
    exchangeRateSource: {
      // e.g. 'PRIVATBANK_API' or 'MOCK_PRIVATBANK'
      type: String,
      required: true,
      default: 'MOCK_PRIVATBANK',
    },
    exchangeRateDate: {
      // Date when the rate was applied (usually "today").
      type: Date,
      required: true,
      default: Date.now,
    },

    // ---- AD STATUS AND MODERATION ----
    status: {
      // ACTIVE, INACTIVE, REQUIRES_REVIEW, etc.
      type: String,
      enum: Object.values(AdStatus),
      required: true,
      default: AdStatus.ACTIVE,
    },

    // How many times the seller tried to edit ad text
    // and still used prohibited words (for the "3 attempts" rule).
    profanityCheckAttempts: {
      type: Number,
      required: true,
      default: 0,
    },
    // Maximum allowed attempts before we lock the ad and send it to a manager.
    maxProfanityAttempts: {
      type: Number,
      required: true,
      default: 3,
    },

    // ---- STATISTICS ----
    // Total number of views for this ad (for basic stats and premium analytics).
    totalViews: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    // Automatically add createdAt and updatedAt timestamps.
    timestamps: true,
  },
);

export const AdModel = model('Ad', adSchema);
