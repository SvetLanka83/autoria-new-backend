import type { Request } from 'express';

import { AccountType } from '../enums/account-type.enum';
import type { AdDocument } from '../repositories/ad.repository';

export interface AuthUserPayload {
  userId: string;
  role: string;
  accountType: AccountType;
  email?: string;
}

export interface AuthRequest extends Request {
  user?: AuthUserPayload;
  refreshToken?: string;
  ad?: AdDocument;
}
