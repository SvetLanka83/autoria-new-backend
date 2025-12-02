// This enum represents user roles in the system.
//
// For now we have:
// - BUYER: can browse cars and contact sellers
// - SELLER: can create ads to sell cars
// - MANAGER: can review and moderate ads, ban users, etc.
// - ADMIN: superuser with full permissions
//
// In the future we can extend this with dealership roles
// (e.g. DEALERSHIP_ADMIN, DEALERSHIP_MANAGER, MECHANIC, etc.).
export enum UserRole {
  BUYER = 'BUYER',
  SELLER = 'SELLER',
  MANAGER = 'MANAGER',
  ADMIN = 'ADMIN',
}
