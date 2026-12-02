import type { NextFunction, Request, Response } from 'express';

import type { AuthRequest } from '../interfaces/auth.interface';
import { authService } from '../services/auth.service';

class AuthController {
  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, name, role } = req.body;

      const data = await authService.registerResponse(
        email,
        password,
        name,
        role,
      );

      return res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      const data = await authService.login(email, password);

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  getMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = authService.getMe(req.user!);

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  refreshTokens = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await authService.refreshTokens(
        req.user!,
        req.refreshToken!,
      );

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = await authService.logout(req.user!.userId);

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController();
