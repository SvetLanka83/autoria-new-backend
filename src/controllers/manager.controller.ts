import type { Request, Response, NextFunction } from 'express';
import { adRepository } from '../repositories/ad.repository';
import { ApiError } from '../errors/api-error';
import { AdStatus } from '../enums/ad-status.enum';

class ManagerController {
  /**
   * GET /api/manager/ads/pending
   * Returns all ads that require manager attention:
   * - Ads with status REQUIRES_REVIEW
   * - Ads that reached max profanity attempts (INACTIVE + attempts >= 3)
   */
  getPendingAds = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ads = await adRepository.getPendingForManager();

      return res.json({
        success: true,
        data: ads.map((ad) => ({
          id: ad._id.toString(),
          title: ad.title,
          description: ad.description,
          status: ad.status,
          profanityCheckAttempts: ad.profanityCheckAttempts,
          maxProfanityAttempts: ad.maxProfanityAttempts,
          sellerId: ad.seller.toString(),
          createdAt: ad.createdAt,
        })),
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /api/manager/ads/:id/approve
   * Approve ad → set status = ACTIVE
   */
  approveAd = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const ad = await adRepository.findById(id);

      if (!ad) {
        throw ApiError.notFound('Ad not found');
      }

      const updated = await adRepository.updateAd(id, {
        status: AdStatus.ACTIVE,
      });

      return res.json({
        success: true,
        data: {
          id: updated!._id.toString(),
          status: updated!.status,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /api/manager/ads/:id/reject
   * Reject ad → set status = INACTIVE
   */
  rejectAd = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const ad = await adRepository.findById(id);

      if (!ad) {
        throw ApiError.notFound('Ad not found');
      }

      const updated = await adRepository.updateAd(id, {
        status: AdStatus.INACTIVE,
      });

      return res.json({
        success: true,
        data: {
          id: updated!._id.toString(),
          status: updated!.status,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}

export const managerController = new ManagerController();
