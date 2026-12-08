import { Router } from 'express';

import { adController } from '../controllers/ad.controller';
import { AccountType } from '../enums/account-type.enum';
import { Permission } from '../enums/permission.enum';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireAccountType } from '../middlewares/account-type.middleware';
import { requirePermission } from '../middlewares/role.middleware';
import { requireAdOwnership } from '../middlewares/ownership.middleware';
import {
  validateBody,
  validateObjectId,
  validateQuery,
} from '../middlewares/validate.middleware';
import {
  createAdSchema,
  updateAdSchema,
  adQuerySchema,
} from '../validations/ad.validation';

const adRouter = Router();

adRouter.get('/', validateQuery(adQuerySchema), adController.getAllAds);

adRouter.get(
  '/my',
  authMiddleware,
  requirePermission(Permission.VIEW_OWN_ADS),
  adController.getMyAds,
);

adRouter.post(
  '/',
  authMiddleware,
  requirePermission(Permission.CREATE_AD),
  validateBody(createAdSchema),
  adController.createAd,
);

adRouter.patch(
  '/:id',
  authMiddleware,
  requirePermission(Permission.UPDATE_OWN_AD),
  validateObjectId('id'),
  requireAdOwnership,
  validateBody(updateAdSchema),
  adController.updateAd,
);

adRouter.delete(
  '/:id',
  authMiddleware,
  requirePermission(Permission.DELETE_OWN_AD),
  validateObjectId('id'),
  requireAdOwnership,
  adController.deleteAd,
);

adRouter.get('/:id/view', validateObjectId('id'), adController.viewAd);

adRouter.get(
  '/:id/stats',
  authMiddleware,
  requirePermission(Permission.VIEW_AD_STATS),
  requireAccountType(AccountType.PREMIUM),
  validateObjectId('id'),
  requireAdOwnership,
  adController.getAdStats,
);

export { adRouter };
