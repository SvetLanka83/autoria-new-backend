import type { Response, NextFunction } from 'express';
import { UserRole } from '../enums/role.enum';
import type { AuthRequest } from '../interfaces/auth.interface';
import { ApiError } from '../errors/api-error';
import { rolePermissions } from '../configs/permissions.config';
import { Permission } from '../enums/permission.enum';

// Checks if the current user has one of the allowed roles.
export const requireRole =
  (...allowedRoles: UserRole[]) =>
  (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw ApiError.unauthorized('User is not authenticated');
    }

    const hasRole = allowedRoles.includes(req.user.role);

    if (!hasRole) {
      throw ApiError.forbidden(
        'You do not have permission to access this resource',
      );
    }

    next();
  };

// Checks if the current user has all required permissions.
export const requirePermission =
  (...requiredPermissions: Permission[]) =>
  (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw ApiError.unauthorized('User is not authenticated');
    }

    const userRole = req.user.role;
    const userPermissions = rolePermissions[userRole] || [];

    const hasAllPermissions = requiredPermissions.every((permission) =>
      userPermissions.includes(permission),
    );

    if (!hasAllPermissions) {
      throw ApiError.forbidden(
        'You do not have enough permissions to perform this action',
      );
    }

    next();
  };
