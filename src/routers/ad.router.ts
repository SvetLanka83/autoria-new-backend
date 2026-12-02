import { Router } from 'express';

import { adController } from '../controllers/ad.controller';
import { AccountType } from '../enums/account-type.enum';
import { UserRole } from '../enums/role.enum';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireAccountType } from '../middlewares/account-type.middleware';
import { requireRole } from '../middlewares/role.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import {
  createAdSchema,
  updateAdTextSchema,
} from '../validations/ad.validation';

const adRouter = Router();

adRouter.get('/', adController.getAllAds);

adRouter.get(
  '/my',
  authMiddleware,
  requireRole(UserRole.SELLER),
  adController.getMyAds,
);

adRouter.post(
  '/',
  authMiddleware,
  requireRole(UserRole.SELLER),
  validateBody(createAdSchema),
  adController.createAd,
);

adRouter.patch(
  '/:id',
  authMiddleware,
  requireRole(UserRole.SELLER),
  validateBody(updateAdTextSchema),
  adController.updateAdText,
);

adRouter.get('/:id/view', adController.viewAd);

adRouter.get(
  '/:id/stats',
  authMiddleware,
  requireRole(UserRole.SELLER),
  requireAccountType(AccountType.PREMIUM),
  adController.getAdStats,
);

export { adRouter };
