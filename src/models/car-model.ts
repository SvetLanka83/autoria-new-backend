import { Schema, model, type Document, type Types } from 'mongoose';

// This interface describes a car model document in MongoDB.
// Example:
//   brand: ObjectId (ref to Brand, e.g. BMW)
//   name: 'X5'
export interface ICarModel extends Document {
  name: string;
  brand: Types.ObjectId; // reference to Brand._id
}

const carModelSchema = new Schema<ICarModel>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      uppercase: true, // store as upper case for easier search / uniqueness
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

export const CarModelModel = model<ICarModel>('CarModel', carModelSchema);
