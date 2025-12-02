import type { Request } from 'express';
import { UserRole } from '../enums/role.enum';
import { AccountType } from '../enums/account-type.enum';

// Что мы кладём в req.user в authMiddleware
export interface AuthUserPayload {
  userId: string;
  role: UserRole;
  accountType: AccountType;
  email?: string;
}

// Расширенный Request, который содержит user
export interface AuthRequest extends Request {
  user?: AuthUserPayload;
}
