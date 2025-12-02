import { UserRole } from '../enums/role.enum';
import { Permission } from '../enums/permission.enum';

// This configuration maps each user role to a list of allowed permissions.
// It is a simple, extensible way to support new roles in the future
// (e.g., dealership managers, mechanics, salespeople, etc.).
export const rolePermissions: Record<UserRole, Permission[]> = {
  [UserRole.BUYER]: [Permission.VIEW_CARS],

  [UserRole.SELLER]: [
    Permission.VIEW_CARS,
    Permission.CREATE_AD,
    Permission.EDIT_OWN_AD,
    Permission.DELETE_OWN_AD,
  ],

  [UserRole.MANAGER]: [
    Permission.VIEW_CARS,
    Permission.CREATE_AD,
    Permission.EDIT_OWN_AD,
    Permission.DELETE_OWN_AD,
    Permission.VIEW_ALL_ADS,
    Permission.REVIEW_AD,
    Permission.BAN_USER,
  ],

  [UserRole.ADMIN]: [
    Permission.VIEW_CARS,
    Permission.CREATE_AD,
    Permission.EDIT_OWN_AD,
    Permission.DELETE_OWN_AD,
    Permission.VIEW_ALL_ADS,
    Permission.REVIEW_AD,
    Permission.BAN_USER,
    Permission.MANAGE_BRANDS,
    Permission.MANAGE_ROLES,
    Permission.MANAGE_DEALERSHIP,
  ],
};
