import { Schema, model } from 'mongoose';

import { UserRole } from '../enums/role.enum';
import { AccountType } from '../enums/account-type.enum';
import type { IUser } from '../interfaces/user.interface';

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
    isBlocked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

export const UserModel = model<IUser>('User', userSchema);
