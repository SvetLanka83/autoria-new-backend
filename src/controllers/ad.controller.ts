import type { Request, Response, NextFunction } from 'express';

import type { AuthRequest } from '../interfaces/auth.interface';
import { adService } from '../services/ad.service';

class AdController {
  getAllAds = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await adService.getAllAds();

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  createAd = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = await adService.createAdForSeller({
        sellerId: req.user!.userId,
        accountType: req.user!.accountType,
        dto: req.body,
      });

      return res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };

  getMyAds = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = await adService.getMyAds(req.user!.userId);

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  updateAdText = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await adService.updateAdTextForSeller({
        adId: req.params.id,
        sellerId: req.user!.userId,
        newTitle: req.body.title,
        newDescription: req.body.description,
        newContactPhone: req.body.contactPhone,
      });

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  viewAd = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await adService.viewAd(req.params.id);

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  getAdStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = await adService.getAdStatsForSeller({
        adId: req.params.id,
        sellerId: req.user!.userId,
      });

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };
}

export const adController = new AdController();
