import { Router } from 'express';

import { brandController } from '../controllers/brand.controller';
import { Permission } from '../enums/permission.enum';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/role.middleware';
import {
  validateBody,
  validateObjectId,
} from '../middlewares/validate.middleware';
import {
  createBrandSchema,
  createCarModelSchema,
  requestMissingBrandSchema,
  requestMissingModelSchema,
} from '../validations/brand.validation';

const brandRouter = Router();

brandRouter.get('/', brandController.getAllBrands);

brandRouter.get(
  '/:brandId/models',
  validateObjectId('brandId'),
  brandController.getModelsByBrand,
);

brandRouter.post(
  '/request-missing',
  authMiddleware,
  validateBody(requestMissingBrandSchema),
  brandController.requestMissingBrand,
);

brandRouter.post(
  '/:brandId/models/request-missing',
  authMiddleware,
  validateObjectId('brandId'),
  validateBody(requestMissingModelSchema),
  brandController.requestMissingModel,
);

brandRouter.post(
  '/',
  authMiddleware,
  requirePermission(Permission.MANAGE_BRANDS),
  validateBody(createBrandSchema),
  brandController.createBrand,
);

brandRouter.post(
  '/:brandId/models',
  authMiddleware,
  requirePermission(Permission.MANAGE_BRANDS),
  validateObjectId('brandId'),
  validateBody(createCarModelSchema),
  brandController.createCarModel,
);

export { brandRouter };
