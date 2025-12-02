import { Router } from 'express';

import { authMiddleware } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/role.middleware';
import { UserRole } from '../enums/role.enum';
import { brandController } from '../controllers/brand.controller';
import { createBrandSchema } from '../validations/brand.validation';
import { validateBody } from '../middlewares/validate.middleware';

const brandRouter = Router();

// Simple ping route to verify router is loaded.
brandRouter.get('/ping', (req, res) => {
  return res.json({
    success: true,
    route: '/api/brands/ping from brand.router.ts',
  });
});

// ---------- PUBLIC ROUTES ----------

// GET /api/brands  – list all brands
brandRouter.get('/', (req, res, next) =>
  brandController.getAllBrands(req, res, next),
);

// GET /api/brands/:id – get brand by id
brandRouter.get('/:id', (req, res, next) =>
  brandController.getBrandById(req, res, next),
);

// GET /api/brands/:brandId/models – list models for brand
brandRouter.get('/:brandId/models', (req, res, next) =>
  brandController.getModelsByBrand(req, res, next),
);

// ---------- USER ROUTES (SELLER, any logged-in user) ----------

// POST /api/brands/request-missing
// Logged-in user reports that a brand is missing in dropdown.
brandRouter.post('/request-missing', authMiddleware, (req, res, next) =>
  brandController.requestMissingBrand(req, res, next),
);

// ---------- ADMIN ROUTES ----------

// POST /api/brands  – create brand (ADMIN only)
brandRouter.post(
  '/',
  authMiddleware,
  requireRole(UserRole.ADMIN),
  (req, res, next) => brandController.createBrand(req, res, next),
);

// PATCH /api/brands/:id – update brand (ADMIN only)
brandRouter.patch(
  '/:id',
  authMiddleware,
  requireRole(UserRole.ADMIN),
  (req, res, next) => brandController.updateBrand(req, res, next),
);

// DELETE /api/brands/:id – delete brand (ADMIN only)
brandRouter.delete(
  '/:id',
  authMiddleware,
  requireRole(UserRole.ADMIN),
  (req, res, next) => brandController.deleteBrand(req, res, next),
);

// POST /api/brands/:brandId/models – create model (ADMIN only)
brandRouter.post(
  '/:brandId/models',
  authMiddleware,
  requireRole(UserRole.ADMIN),
  (req, res, next) => brandController.createCarModel(req, res, next),
);
// POST /api/brands  – only ADMIN + Joi validation
brandRouter.post(
  '/',
  authMiddleware,
  requireRole(UserRole.ADMIN),
  validateBody(createBrandSchema),
  (req, res, next) => brandController.createBrand(req, res, next),
);
export { brandRouter };
