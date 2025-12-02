import type { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

import { config } from '../configs/config';
import { UserRole } from '../enums/role.enum';
import { AccountType } from '../enums/account-type.enum';
import type { AuthRequest } from '../types/auth-request.type';
import { ApiError } from '../errors/api-error';

// This interface describes the payload we store inside the access token.
interface JwtPayload {
  userId: string;
  role: UserRole;
  accountType: AccountType;
  iat: number;
  exp: number;
}

// This middleware protects routes by requiring a valid access token.
export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Authorization header is missing or invalid');
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, config.jwtAccessSecret) as JwtPayload;

    // Attach decoded user information to the request object.
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
      accountType: decoded.accountType,
    };

    next();
  } catch (error) {
    throw ApiError.unauthorized('Invalid or expired access token');
  }
};
