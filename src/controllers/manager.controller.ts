import type { NextFunction, Request, Response } from 'express';

import { managerService } from '../services/manager.service';

class ManagerController {
  getAllAds = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await managerService.getAllAds();

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  getPendingAds = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await managerService.getPendingAds();

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  updateAdStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await managerService.updateAdStatus(
        req.params.id,
        req.body.status,
      );

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  deleteAd = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await managerService.deleteAd(req.params.id);

      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };
}

export const managerController = new ManagerController();
