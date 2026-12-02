import type { Document } from 'mongoose';

import { AccountType } from '../enums/account-type.enum';
import { UserRole } from '../enums/role.enum';

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  accountType: AccountType;
  refreshToken?: string | null;
  isBlocked: boolean;
}

export interface RegisteredUserData {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  accountType: AccountType;
}
