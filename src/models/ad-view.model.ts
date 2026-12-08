import { Schema, model, type Document, type Types } from 'mongoose';

export interface IAdView extends Document {
  ad: Types.ObjectId;
  date: Date;
  count: number;
}

const adViewSchema = new Schema<IAdView>({
  ad: {
    type: Schema.Types.ObjectId,
    ref: 'Ad',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  count: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
  },
});

adViewSchema.index({ ad: 1, date: 1 }, { unique: true });

export const AdViewModel = model<IAdView>('AdView', adViewSchema);
