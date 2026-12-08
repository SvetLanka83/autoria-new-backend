import { Router } from 'express';

import { userController } from '../controllers/user.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/role.middleware';
import { requireAccountType } from '../middlewares/account-type.middleware';
import {
  validateBody,
  validateObjectId,
} from '../middlewares/validate.middleware';
import { registerSchema } from '../validations/auth.validation';
import {
  purchasePremiumSchema,
  updateBlockedStatusSchema,
} from '../validations/user.validation';
import { Permission } from '../enums/permission.enum';
import { AccountType } from '../enums/account-type.enum';

const userRouter = Router();

userRouter.get(
  '/',
  authMiddleware,
  requirePermission(Permission.BAN_USER),
  userController.getAllUsers,
);

userRouter.patch(
  '/:id/block',
  authMiddleware,
  requirePermission(Permission.BAN_USER),
  validateObjectId('id'),
  validateBody(updateBlockedStatusSchema),
  userController.updateBlockedStatus,
);

userRouter.post(
  '/manager',
  authMiddleware,
  requirePermission(Permission.MANAGE_ROLES),
  validateBody(registerSchema),
  userController.createManager,
);

userRouter.post(
  '/premium',
  authMiddleware,
  requirePermission(Permission.PURCHASE_PREMIUM),
  validateBody(purchasePremiumSchema),
  requireAccountType(AccountType.BASIC),
  userController.purchasePremium,
);

export { userRouter };
