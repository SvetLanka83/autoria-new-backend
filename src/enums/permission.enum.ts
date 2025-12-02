// This enum describes all possible permissions in the system.
// It is designed with future extension (dealerships, managers, mechanics, etc.) in mind.
export enum Permission {
  VIEW_CARS = 'VIEW_CARS', // browse listings
  CREATE_AD = 'CREATE_AD', // create a new car ad
  EDIT_OWN_AD = 'EDIT_OWN_AD', // edit own ads
  DELETE_OWN_AD = 'DELETE_OWN_AD', // delete own ads

  VIEW_ALL_ADS = 'VIEW_ALL_ADS', // view all ads (for managers/admins)
  REVIEW_AD = 'REVIEW_AD', // review suspicious ads
  BAN_USER = 'BAN_USER', // block users or sellers

  MANAGE_BRANDS = 'MANAGE_BRANDS', // add/remove car brands and models
  MANAGE_ROLES = 'MANAGE_ROLES', // manage user roles and permissions
  MANAGE_DEALERSHIP = 'MANAGE_DEALERSHIP', // manage dealership users (future requirement)
}
