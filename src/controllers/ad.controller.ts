import type { Request, Response, NextFunction } from 'express';

import type { AuthRequest } from '../interfaces/auth.interface';
import type { AdQueryDto } from '../interfaces/ad.interface';
import { adService } from '../services/ad.service';

class AdController {
  getAllAds = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const query = res.locals.validatedQuery as AdQueryDto;

      const data = await adService.getAllAds(query);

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

  updateAd = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = await adService.updateAdForSeller({
        ad: req.ad!,
        sellerId: req.user!.userId,
        dto: req.body,
      });

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  deleteAd = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = await adService.deleteAdForSeller(req.ad!);

      return res.status(200).json(data);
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
        ad: req.ad!,
      });

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };
}

export const adController = new AdController();
