import type { Request, Response, NextFunction } from 'express';

import { ApiError } from '../errors/api-error';
import { authService } from '../services/auth.service';
import { AuthRequest } from '../types/auth-request.type';

class AuthController {
  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, name } = req.body;

      if (!email || !password || !name) {
        throw ApiError.badRequest('Email, password and name are required');
      }

      const user = await authService.register(email, password, name);

      return res.status(201).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw ApiError.badRequest('Email and password are required');
      }

      const tokens = await authService.login(email, password);

      return res.json({
        success: true,
        data: tokens,
      });
    } catch (error) {
      next(error);
    }
  };
  /**
   * POST /api/auth/refresh
   * Accepts { refreshToken } in body and returns new access/refresh tokens.
   */
  refreshTokens = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw ApiError.badRequest('Refresh token is required');
      }

      const tokens = await authService.refreshTokens(refreshToken);

      return res.json({
        success: true,
        data: tokens,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/auth/logout
   * Requires authenticated user (AuthRequest from authMiddleware).
   * Clears refresh token for this user in DB.
   */
  logout = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw ApiError.unauthorized('User is not authenticated');
      }

      await authService.logout(req.user.userId);

      return res.json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController();
