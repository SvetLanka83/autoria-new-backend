import { UserRole } from '../enums/role.enum';
import { Permission } from '../enums/permission.enum';

export const rolePermissions: Record<UserRole, Permission[]> = {
  [UserRole.BUYER]: [],

  [UserRole.SELLER]: [
    Permission.CREATE_AD,
    Permission.VIEW_OWN_ADS,
    Permission.UPDATE_OWN_AD,
    Permission.DELETE_OWN_AD,
    Permission.VIEW_AD_STATS,
    Permission.PURCHASE_PREMIUM,
  ],

  [UserRole.MANAGER]: [
    Permission.VIEW_ALL_ADS,
    Permission.REVIEW_AD,
    Permission.BAN_USER,
    Permission.PROTECTED_FROM_BLOCK,
  ],

  [UserRole.ADMIN]: Object.values(Permission),
};
