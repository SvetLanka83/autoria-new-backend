import { Router } from 'express';

import { authController } from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { refreshTokenMiddleware } from '../middlewares/refresh-token.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { loginSchema, registerSchema } from '../validations/auth.validation';

const authRouter = Router();

authRouter.post(
  '/register',
  validateBody(registerSchema),
  authController.register,
);

authRouter.post('/login', validateBody(loginSchema), authController.login);

authRouter.get('/me', authMiddleware, authController.getMe);

authRouter.post(
  '/refresh',
  refreshTokenMiddleware,
  authController.refreshTokens,
);

authRouter.post('/logout', authMiddleware, authController.logout);

export { authRouter };
