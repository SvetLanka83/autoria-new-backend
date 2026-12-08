import type { Response, NextFunction } from 'express';

import type { AuthRequest } from '../interfaces/auth.interface';
import { ApiError } from '../errors/api-error';
import { adRepository } from '../repositories/ad.repository';

export const requireAdOwnership = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized();
    }

    const ad = await adRepository.findById(req.params.id);

    if (!ad) {
      throw ApiError.notFound('Ad not found');
    }

    if (ad.seller.toString() !== req.user.userId) {
      throw ApiError.forbidden('You can access only your own ads');
    }

    req.ad = ad;

    next();
  } catch (error) {
    next(error);
  }
};
