import { Router } from 'express';

import { managerController } from '../controllers/manager.controller';
import { Permission } from '../enums/permission.enum';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/role.middleware';
import {
  validateBody,
  validateObjectId,
} from '../middlewares/validate.middleware';
import { updateAdStatusSchema } from '../validations/manager.validation';

const managerRouter = Router();

managerRouter.use(authMiddleware);

managerRouter.get(
  '/ads/pending',
  requirePermission(Permission.REVIEW_AD),
  managerController.getPendingAds,
);

managerRouter.get(
  '/ads',
  requirePermission(Permission.VIEW_ALL_ADS),
  managerController.getAllAds,
);

managerRouter.patch(
  '/ads/:id/status',
  requirePermission(Permission.REVIEW_AD),
  validateObjectId('id'),
  validateBody(updateAdStatusSchema),
  managerController.updateAdStatus,
);

managerRouter.delete(
  '/ads/:id',
  requirePermission(Permission.REVIEW_AD),
  validateObjectId('id'),
  managerController.deleteAd,
);

export { managerRouter };
