import { Schema, model, type Document, type Types } from 'mongoose';

// This interface describes how Brand documents look in MongoDB.
export interface IBrand extends Document {
  name: string;
  country?: string;
  // Array of related car models (we keep reference, but models live in separate collection)
  models?: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

// Brand schema: separate collection for car brands (BMW, Audi, etc.).
const brandSchema = new Schema<IBrand>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true, // store brand names in uppercase to avoid duplicates like "Bmw" vs "BMW"
    },
    country: {
      type: String,
      required: false,
      trim: true,
    },
    models: [
      {
        type: Schema.Types.ObjectId,
        ref: 'CarModel',
      },
    ],
  },
  {
    timestamps: true, // automatically adds createdAt and updatedAt
  },
);

export const BrandModel = model<IBrand>('Brand', brandSchema);
