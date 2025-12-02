import { Schema, model, type Document, type Types } from 'mongoose';

// One record = one view of ad at some moment.
export interface IAdView extends Document {
  ad: Types.ObjectId;
  viewedAt: Date;
}

const adViewSchema = new Schema<IAdView>({
  ad: {
    type: Schema.Types.ObjectId,
    ref: 'Ad',
    required: true,
  },
  viewedAt: {
    type: Date,
    required: true,
    default: Date.now,
  },
});

export const AdViewModel = model<IAdView>('AdView', adViewSchema);
