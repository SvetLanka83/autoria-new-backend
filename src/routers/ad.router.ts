import { Router } from 'express';
import { adController } from '../controllers/ad.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/role.middleware';
import { UserRole } from '../enums/role.enum';
import { validateBody } from '../middlewares/validate.middleware';
import {
  createAdSchema,
  updateAdTextSchema,
} from '../validations/ad.validation';

const adRouter = Router();

// POST /api/ads  – create new ad (SELLER only)
adRouter.post(
  '/',
  authMiddleware,
  requireRole(UserRole.SELLER),
  validateBody(createAdSchema),
  (req, res, next) => adController.createAd(req, res, next),
);

// GET /api/ads/my – get all ads for current seller
adRouter.get(
  '/my',
  authMiddleware,
  requireRole(UserRole.SELLER),
  (req, res, next) => adController.getMyAds(req, res, next),
);

// PATCH /api/ads/:id – edit ad text
adRouter.patch(
  '/:id',
  authMiddleware,
  requireRole(UserRole.SELLER),
  validateBody(updateAdTextSchema),
  (req, res, next) => adController.updateAdText(req, res, next),
);

// Public view
adRouter.get('/:id/view', (req, res, next) =>
  adController.viewAd(req, res, next),
);

// Stats
adRouter.get(
  '/:id/stats',
  authMiddleware,
  requireRole(UserRole.SELLER),
  (req, res, next) => adController.getAdStats(req, res, next),
);

export { adRouter };
