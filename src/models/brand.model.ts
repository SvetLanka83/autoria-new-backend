import { Schema, model, type Document } from 'mongoose';

export interface IBrand extends Document {
  name: string;
  country?: string;
  createdAt: Date;
  updatedAt: Date;
}

const brandSchema = new Schema<IBrand>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    country: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

export const BrandModel = model<IBrand>('Brand', brandSchema);
