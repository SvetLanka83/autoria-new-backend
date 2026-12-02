import type { Request, Response, NextFunction } from 'express';

import { userService } from '../services/user.service';
import type { AuthRequest } from '../interfaces/auth.interface';

class UserController {
  getAllUsers = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await userService.getAllUsers();

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  blockUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await userService.blockUser(req.params.id);

      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };

  unblockUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await userService.unblockUser(req.params.id);

      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };

  createManager = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, name } = req.body;

      const data = await userService.createManager(email, password, name);

      return res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };

  purchasePremium = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await userService.purchasePremium(
        req.user!.userId,
        req.body.simulateSuccess,
      );

      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };
}

export const userController = new UserController();
