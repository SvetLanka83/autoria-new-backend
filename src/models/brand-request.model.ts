import { Schema, model, type Document } from 'mongoose';

// This interface describes a request from a user to add a missing brand.
export interface IBrandRequest extends Document {
  name: string; // requested brand name
  comment?: string; // optional comment from user
  requestedByUserId: string; // who requested
  requestedByEmail: string; // email of requester (for admin info)
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
}

const brandRequestSchema = new Schema<IBrandRequest>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    comment: {
      type: String,
      required: false,
      trim: true,
    },
    requestedByUserId: {
      type: String,
      required: true,
    },
    requestedByEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
    },
  },
  {
    timestamps: true,
  },
);

export const BrandRequestModel = model<IBrandRequest>(
  'BrandRequest',
  brandRequestSchema,
);
