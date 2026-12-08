import type { Response, NextFunction } from 'express';

import type { AuthRequest } from '../interfaces/auth.interface';
import { ApiError } from '../errors/api-error';
import { Permission } from '../enums/permission.enum';
import { roleRepository } from '../repositories/role.repository';

export const requirePermission =
  (...requiredPermissions: Permission[]) =>
  async (req: AuthRequest, _res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw ApiError.unauthorized('User is not authenticated');
      }

      const role = await roleRepository.findByName(req.user.role);

      if (!role) {
        throw ApiError.forbidden('User role not found');
      }

      const hasAllPermissions = requiredPermissions.every((permission) =>
        role.permissions.includes(permission),
      );

      if (!hasAllPermissions) {
        throw ApiError.forbidden(
          'You do not have enough permissions to perform this action',
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
