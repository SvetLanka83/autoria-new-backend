import type { Response, NextFunction } from 'express';

import { ApiError } from '../errors/api-error';
import type { AuthRequest } from '../interfaces/auth.interface';
import { authRepository } from '../repositories/auth.repository';
import { tokenService } from '../services/token.service';

export const refreshTokenMiddleware = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Refresh token is required');
    }

    const refreshToken = authHeader.split(' ')[1];

    const userId = tokenService.verifyRefreshToken(refreshToken);

    const user = await authRepository.findById(userId);

    // Reject revoked or previously replaced refresh tokens.
    if (!user || user.refreshToken !== refreshToken) {
      throw ApiError.unauthorized('Refresh token is not valid or revoked');
    }

    if (user.isBlocked) {
      throw ApiError.forbidden('Your account is blocked');
    }

    req.user = {
      userId,
      role: user.role,
      accountType: user.accountType,
    };

    // Pass the current refresh token for token rotation.
    req.refreshToken = refreshToken;

    next();
  } catch (error) {
    next(error);
  }
};
