import type { Document } from 'mongoose';

import { AccountType } from '../enums/account-type.enum';

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  role: string;
  accountType: AccountType;
  refreshToken?: string | null;
  isBlocked: boolean;
}

export interface RegisteredUserData {
  id: string;
  email: string;
  name: string;
  role: string;
  accountType: AccountType;
}
