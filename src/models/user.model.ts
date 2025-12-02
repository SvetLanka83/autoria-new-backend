import { Schema, model, type Document } from 'mongoose';
import { UserRole } from '../enums/role.enum';
import { AccountType } from '../enums/account-type.enum';

// This interface describes the shape of a User document in MongoDB.
// It extends Mongoose's Document type, so Mongoose-specific fields
// like _id, createdAt, updatedAt will also be available.
export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  accountType: AccountType;
  refreshToken?: string | null;
}

// Define the Mongoose schema for the User collection.
const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.SELLER,
    },
    accountType: {
      type: String,
      enum: Object.values(AccountType),
      default: AccountType.BASIC,
    },
    refreshToken: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Create and export the Mongoose model.
export const UserModel = model<IUser>('User', userSchema);
