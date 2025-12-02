import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/role.middleware';
import { UserRole } from '../enums/role.enum';
import { managerController } from '../controllers/manager.controller';

const managerRouter = Router();

// All manager routes require authentication + MANAGER role
managerRouter.use(authMiddleware, requireRole(UserRole.MANAGER));

/**
 * GET /api/manager/ads/pending
 * Returns a list of ads that require review:
 * - Ads with status REQUIRES_REVIEW
 * - Ads with 3 failed profanity attempts (INACTIVE)
 */
managerRouter.get('/ads/pending', (req, res, next) =>
  managerController.getPendingAds(req, res, next),
);

/**
 * PATCH /api/manager/ads/:id/approve
 * Manager approves the ad → status becomes ACTIVE
 */
managerRouter.patch('/ads/:id/approve', (req, res, next) =>
  managerController.approveAd(req, res, next),
);

/**
 * PATCH /api/manager/ads/:id/reject
 * Manager rejects the ad → status becomes INACTIVE
 */
managerRouter.patch('/ads/:id/reject', (req, res, next) =>
  managerController.rejectAd(req, res, next),
);

export { managerRouter };
