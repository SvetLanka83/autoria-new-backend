import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import type { AuthRequest } from '../types/auth-request.type';
import { requireRole } from '../middlewares/role.middleware';
import { UserRole } from '../enums/role.enum';

import { validateBody } from '../middlewares/validate.middleware';
import {
  loginSchema,
  registerSchema,
  refreshSchema,
} from '../validations/auth.validation';

const authRouter = Router();

// ---------- USERS LIST (ADMIN ONLY) ----------
authRouter.get(
  '/users',
  authMiddleware,
  requireRole(UserRole.ADMIN),
  async (req, res, next) => {
    // ... твой код get users, оставь как было
  },
);

// ---------- REGISTER / LOGIN с Joi-валидацией ----------
authRouter.post('/register', validateBody(registerSchema), (req, res, next) =>
  authController.register(req, res, next),
);

authRouter.post('/login', validateBody(loginSchema), (req, res, next) =>
  authController.login(req, res, next),
);

// ---------- ME ----------
authRouter.get('/me', authMiddleware, (req: AuthRequest, res) => {
  return res.json({
    success: true,
    data: req.user,
  });
});

// ---------- ADMIN-ONLY TEST ----------
authRouter.get(
  '/admin-only',
  authMiddleware,
  requireRole(UserRole.ADMIN),
  (req: AuthRequest, res) => {
    return res.json({
      success: true,
      message: 'Hello, admin! This route is restricted to ADMIN role.',
      user: req.user,
    });
  },
);

// ---------- MAKE-ME-ADMIN (DEV) ----------
authRouter.post(
  '/make-me-admin',
  authMiddleware,
  async (req: AuthRequest, res, next) => {
    // ... твой существующий код
  },
);

// ---------- REFRESH TOKENS ----------
authRouter.post('/refresh', validateBody(refreshSchema), (req, res, next) =>
  authController.refreshTokens(req, res, next),
);

// ---------- LOGOUT ----------
authRouter.post('/logout', authMiddleware, (req: AuthRequest, res, next) =>
  authController.logout(req as AuthRequest, res, next),
);

export { authRouter };
