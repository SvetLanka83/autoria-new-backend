import type { Request, Response, NextFunction } from 'express';
import { adService } from '../services/ad.service';
import { ApiError } from '../errors/api-error';
import type { AuthRequest } from '../types/auth-request.type';
import { Currency } from '../enums/currency.enum';
import { AdModel } from '../models/ad.model';

class AdController {
  /**
   * GET /api/ads
   * Public endpoint: returns all ads from the database.
   */
  getAllAds = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ads = await AdModel.find()
        .populate('seller')
        .populate('brand')
        .populate('model');

      return res.json({
        success: true,
        data: ads,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/ads
   * Create a new ad for the currently logged-in seller.
   *
   * Steps:
   * 1. Check that user is authenticated (AuthRequest comes from authMiddleware).
   * 2. Validate required fields from request body.
   * 3. Call AdService.createAdForSeller(...) which contains all business logic:
   *    - BASIC vs PREMIUM limit
   *    - profanity check
   *    - currency conversion using exchangeRateService
   * 4. Return the ad object returned by the service.
   */
  createAd = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authReq = req as AuthRequest;

      if (!authReq.user) {
        throw ApiError.unauthorized('User is not authenticated');
      }

      const {
        title,
        description,
        brandId,
        modelId,
        locationRegion,
        locationCity,
        priceValue,
        priceCurrency,
      } = req.body;

      // Basic validation of required fields
      if (!title || !description) {
        throw ApiError.badRequest('Title and description are required');
      }

      if (!brandId || !modelId) {
        throw ApiError.badRequest('BrandId and modelId are required');
      }

      if (!locationRegion || !locationCity) {
        throw ApiError.badRequest('Location region and city are required');
      }

      if (
        priceValue === undefined ||
        priceValue === null ||
        isNaN(Number(priceValue))
      ) {
        throw ApiError.badRequest('Price value is required');
      }

      if (!priceCurrency) {
        throw ApiError.badRequest('Price currency is required');
      }

      // Validate that priceCurrency is one of allowed enum values: USD, EUR, UAH
      if (!Object.values(Currency).includes(priceCurrency as Currency)) {
        throw ApiError.badRequest(
          'Price currency must be one of USD, EUR, UAH',
        );
      }

      // Call service layer with validated DTO
      const ad = await adService.createAdForSeller({
        sellerId: authReq.user.userId,
        accountType: authReq.user.accountType,
        dto: {
          title,
          description,
          brandId,
          modelId,
          locationRegion,
          locationCity,
          priceValue: Number(priceValue),
          priceCurrency,
        },
      });

      // Important: we return the object from service as-is
      // so that all price & exchange fields are visible in API response.
      return res.status(201).json({
        success: true,
        data: ad,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/ads/my
   * Returns all ads created by the currently logged-in seller.
   * Used for "My ads" page in the frontend.
   */
  getMyAds = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authReq = req as AuthRequest;

      if (!authReq.user) {
        throw ApiError.unauthorized('User is not authenticated');
      }

      const ads = await adService.getMyAds(authReq.user.userId);

      return res.json({
        success: true,
        data: ads,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /api/ads/:id
   * Allows seller to update only title/description of their ad.
   *
   * Business rules:
   * - Only ad owner can edit.
   * - We apply profanity check.
   * - Bad attempts are limited by maxProfanityAttempts (e.g. 3).
   * - After limit is reached the ad becomes INACTIVE and should be checked by manager.
   */
  updateAdText = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authReq = req as AuthRequest;

      if (!authReq.user) {
        throw ApiError.unauthorized('User is not authenticated');
      }

      const { id } = req.params;
      const { title, description } = req.body;

      // At least one field must be provided
      if (!title && !description) {
        throw ApiError.badRequest(
          'At least one of title or description must be provided',
        );
      }

      const updated = await adService.updateAdTextForSeller({
        adId: id,
        sellerId: authReq.user.userId,
        newTitle: title,
        newDescription: description,
      });

      return res.json({
        success: true,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/ads/:id/view
   * Public endpoint for viewing an ad.
   *
   * - Increments totalViews on the ad.
   * - Creates a separate AdView record (used for statistics).
   * - Returns public ad data.
   */
  viewAd = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const ad = await adService.viewAd(id);

      return res.json({
        success: true,
        data: ad,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/ads/:id/stats
   * Returns statistics for a given ad:
   * - total views
   * - views today / last 7 days / last 30 days
   * - average price in region
   * - average price in whole country
   *
   * Access:
   * - Only the ad owner.
   * - Only if the seller has PREMIUM account (according to requirements).
   */
  getAdStats = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authReq = req as AuthRequest;

      if (!authReq.user) {
        throw ApiError.unauthorized('User is not authenticated');
      }

      const { id } = req.params;

      const stats = await adService.getAdStatsForSeller({
        adId: id,
        sellerId: authReq.user.userId,
        accountType: authReq.user.accountType,
      });

      return res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };
}

export const adController = new AdController();
