import { randomUUID } from 'node:crypto';

import jwt from 'jsonwebtoken';

import { config } from '../configs/config';
import { ApiError } from '../errors/api-error';
import type { AuthUserPayload } from '../interfaces/auth.interface';
import type { AuthTokens } from '../interfaces/token.interface';

class TokenService {
  public generateTokens(payload: AuthUserPayload): AuthTokens {
    const accessToken = jwt.sign(payload, config.jwtAccessSecret, {
      expiresIn: config.jwtAccessLifetime,
    });

    const refreshToken = jwt.sign(
      {
        userId: payload.userId,
        jti: randomUUID(),
      },
      config.jwtRefreshSecret,
      { expiresIn: config.jwtRefreshLifetime },
    );

    return { accessToken, refreshToken };
  }

  public verifyAccessToken(token: string): AuthUserPayload {
    try {
      return jwt.verify(token, config.jwtAccessSecret) as AuthUserPayload;
    } catch {
      throw ApiError.unauthorized('Invalid or expired access token');
    }
  }

  public verifyRefreshToken(token: string): string {
    try {
      const payload = jwt.verify(token, config.jwtRefreshSecret);

      if (
        typeof payload === 'string' ||
        typeof payload.userId !== 'string' ||
        !payload.userId
      ) {
        throw ApiError.unauthorized('Invalid refresh token');
      }

      return payload.userId;
    } catch {
      throw ApiError.unauthorized('Invalid refresh token');
    }
  }
}

export const tokenService = new TokenService();
