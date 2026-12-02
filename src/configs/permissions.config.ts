import { UserRole } from '../enums/role.enum';
import { Permission } from '../enums/permission.enum';

export const rolePermissions: Record<UserRole, Permission[]> = {
  [UserRole.BUYER]: [],

  [UserRole.SELLER]: [],

  [UserRole.MANAGER]: [
    Permission.VIEW_ALL_ADS,
    Permission.REVIEW_AD,
    Permission.BAN_USER,
  ],

  [UserRole.ADMIN]: [
    Permission.VIEW_ALL_ADS,
    Permission.REVIEW_AD,
    Permission.BAN_USER,
    Permission.MANAGE_BRANDS,
    Permission.MANAGE_ROLES,
  ],
};
