import { Schema, model, type Document, type Types } from 'mongoose';

export interface ICarModel extends Document {
  name: string;
  brand: Types.ObjectId;
}

const carModelSchema = new Schema<ICarModel>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    brand: {
      type: Schema.Types.ObjectId,
      ref: 'Brand',
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

carModelSchema.index({ brand: 1, name: 1 }, { unique: true });

export const CarModelModel = model<ICarModel>('CarModel', carModelSchema);
