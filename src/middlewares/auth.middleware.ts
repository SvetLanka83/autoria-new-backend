import type { Response, NextFunction } from 'express';

import { ApiError } from '../errors/api-error';
import type { AuthRequest } from '../interfaces/auth.interface';
import { authRepository } from '../repositories/auth.repository';
import { tokenService } from '../services/token.service';

export const authMiddleware = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) => {
  try {
    // Extract and verify the access token.
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Authorization header is missing or invalid');
    }

    const token = authHeader.split(' ')[1];

    const decoded = tokenService.verifyAccessToken(token);

    // Check if the user exists and is not blocked.
    const user = await authRepository.findById(decoded.userId);

    if (!user) {
      throw ApiError.unauthorized('User not found');
    }

    if (user.isBlocked) {
      throw ApiError.forbidden('Your account is blocked');
    }

    // Use current role and account type from the database.
    req.user = {
      userId: decoded.userId,
      role: user.role,
      accountType: user.accountType,
    };

    next();
  } catch (error) {
    next(error);
  }
};
