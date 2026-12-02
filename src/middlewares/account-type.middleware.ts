import type { NextFunction, Response } from 'express';

import { AccountType } from '../enums/account-type.enum';
import { ApiError } from '../errors/api-error';
import type { AuthRequest } from '../interfaces/auth.interface';

export const requireAccountType = (accountType: AccountType) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (req.user!.accountType !== accountType) {
      // Prevent users from purchasing PREMIUM twice.
      if (accountType === AccountType.BASIC) {
        return next(ApiError.badRequest('You already have a PREMIUM account'));
      }

      return next(
        ApiError.forbidden('Premium account required to view ad statistics'),
      );
    }

    next();
  };
};
