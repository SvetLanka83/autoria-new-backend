import type { Request } from 'express';

import { UserRole } from '../enums/role.enum';
import { AccountType } from '../enums/account-type.enum';

export interface AuthUserPayload {
  userId: string;
  role: UserRole;
  accountType: AccountType;
  email?: string;
}

export interface AuthRequest extends Request {
  user?: AuthUserPayload;
  refreshToken?: string;
}
