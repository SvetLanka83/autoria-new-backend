import type { Request, Response, NextFunction } from 'express';

import { ApiError } from '../errors/api-error';
import { brandService } from '../services/brand.service';

// This controller receives HTTP requests and passes data to the service.
// It does not contain business logic.
class BrandController {
  // POST /api/brands
  // Create a single brand (ADMIN only, route is protected in router).
  createBrand = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, country } = req.body;

      if (!name) {
        throw ApiError.badRequest('Brand name is required');
      }

      const brand = await brandService.createBrand(name, country);

      return res.status(201).json({
        success: true,
        data: brand,
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/brands
  // Public: get all brands (used for dropdowns on frontend).
  getAllBrands = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const brands = await brandService.getAllBrands();

      return res.json({
        success: true,
        data: brands,
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/brands/:id
  // Public: get a single brand by id.
  getBrandById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const brand = await brandService.getBrandById(id);

      return res.json({
        success: true,
        data: brand,
      });
    } catch (error) {
      next(error);
    }
  };

  // PATCH /api/brands/:id
  // ADMIN only: update brand.
  updateBrand = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { name, country } = req.body;

      const brand = await brandService.updateBrand(id, { name, country });

      return res.json({
        success: true,
        data: brand,
      });
    } catch (error) {
      next(error);
    }
  };

  // DELETE /api/brands/:id
  // ADMIN only: delete brand.
  deleteBrand = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const brand = await brandService.deleteBrand(id);

      return res.json({
        success: true,
        data: brand,
      });
    } catch (error) {
      next(error);
    }
  };

  // POST /api/brands/:brandId/models
  // ADMIN only: create car model for existing brand.
  createCarModel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { brandId } = req.params;
      const { name } = req.body;

      if (!name) {
        throw ApiError.badRequest('Model name is required');
      }

      const model = await brandService.createCarModel(brandId, name);

      return res.status(201).json({
        success: true,
        data: model,
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/brands/:brandId/models
  // Public: get all models for a given brand.
  getModelsByBrand = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { brandId } = req.params;

      const models = await brandService.getModelsByBrand(brandId);

      return res.json({
        success: true,
        data: models,
      });
    } catch (error) {
      next(error);
    }
  };

  // POST /api/brands/request-missing
  // Any logged-in SELLER can call this if brand is missing in dropdown.
  requestMissingBrand = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      // We expect AuthRequest in runtime, but TS type here is Request.
      // We'll cast to any to get req.user (set by authMiddleware).
      const authReq = req as any;

      if (!authReq.user) {
        throw ApiError.unauthorized('User is not authenticated');
      }

      const { name, comment } = req.body;

      if (!name) {
        throw ApiError.badRequest('Brand name is required');
      }

      const result = await brandService.requestMissingBrand({
        name,
        comment,
        userId: authReq.user.userId,
        userEmail: authReq.user.email ?? 'unknown',
      });

      return res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}

export const brandController = new BrandController();
