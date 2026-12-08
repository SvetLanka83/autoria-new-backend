import type { NextFunction, Request, Response } from 'express';

import { brandService } from '../services/brand.service';
import type { AuthRequest } from '../interfaces/auth.interface';

class BrandController {
  createBrand = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, country } = req.body;

      const data = await brandService.createBrand(name, country);

      return res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };

  getAllBrands = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await brandService.getAllBrands();

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  createCarModel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await brandService.createCarModel(
        req.params.brandId,
        req.body.name,
      );

      return res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };

  getModelsByBrand = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await brandService.getModelsByBrand(req.params.brandId);

      return res.json(data);
    } catch (error) {
      next(error);
    }
  };

  requestMissingBrand = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { name, comment } = req.body;

      const data = await brandService.requestMissingBrand({
        name,
        comment,
        userId: req.user!.userId,
      });

      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };

  requestMissingModel = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { name, comment } = req.body;

      const data = await brandService.requestMissingModel({
        brandId: req.params.brandId,
        name,
        comment,
        userId: req.user!.userId,
      });

      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };
}

export const brandController = new BrandController();
