import { UserRole } from '../enums/role.enum';
import { AccountType } from '../enums/account-type.enum';
import { Permission } from '../enums/permission.enum';
import { ApiError } from '../errors/api-error';
import { roleRepository } from '../repositories/role.repository';
import { userRepository } from '../repositories/user.repository';
import { authService } from './auth.service';
import { paymentService } from './payment.service';

class UserService {
  public async getAllUsers() {
    const users = await userRepository.getAllUsers();

    return {
      success: true,
      data: users,
    };
  }

  public async updateBlockedStatus(id: string, isBlocked: boolean) {
    const user = await userRepository.findById(id);

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    const role = await roleRepository.findByName(user.role);

    if (!role) {
      throw ApiError.forbidden('User role not found');
    }

    const permissions = role.permissions;

    if (isBlocked && permissions.includes(Permission.PROTECTED_FROM_BLOCK)) {
      throw ApiError.forbidden('You cannot block this user');
    }

    if (user.isBlocked === isBlocked) {
      throw ApiError.conflict(
        isBlocked ? 'User is already blocked' : 'User is not blocked',
      );
    }

    const updatedUser = await userRepository.updateBlockedStatus(id, isBlocked);

    if (!updatedUser) {
      throw ApiError.notFound('User not found');
    }

    return {
      success: true,
      message: isBlocked
        ? 'User successfully blocked'
        : 'User successfully unblocked',
      data: {
        id: updatedUser._id.toString(),
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
        isBlocked: updatedUser.isBlocked,
      },
    };
  }

  public async createManager(email: string, password: string, name: string) {
    const user = await authService.register(
      email,
      password,
      name,
      UserRole.MANAGER,
    );

    return {
      success: true,
      message: 'Manager successfully created',
      data: user,
    };
  }

  public async purchasePremium(userId: string, simulateSuccess: boolean) {
    const user = await userRepository.findById(userId);

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    const role = await roleRepository.findByName(user.role);

    if (!role) {
      throw ApiError.forbidden('User role not found');
    }

    const permissions = role.permissions;

    if (!permissions.includes(Permission.PURCHASE_PREMIUM)) {
      throw ApiError.forbidden(
        'You do not have permission to purchase PREMIUM',
      );
    }

    if (user.isBlocked) {
      throw ApiError.forbidden('Your account is blocked');
    }

    if (user.accountType === AccountType.PREMIUM) {
      throw ApiError.conflict('User already has a PREMIUM account');
    }

    const paymentSuccessful =
      await paymentService.processPayment(simulateSuccess);

    if (!paymentSuccessful) {
      throw ApiError.badRequest('Payment failed');
    }

    const roles = await roleRepository.findByPermission(
      Permission.PURCHASE_PREMIUM,
    );

    const allowedRoles = roles.map((role) => role.name);

    const updatedUser = await userRepository.upgradeToPremium(
      userId,
      allowedRoles,
    );

    if (!updatedUser) {
      const currentUser = await userRepository.findById(userId);

      if (currentUser?.accountType === AccountType.PREMIUM) {
        throw ApiError.conflict('User already has a PREMIUM account');
      }

      throw ApiError.badRequest('Account upgrade failed');
    }

    return {
      success: true,
      message: 'PREMIUM successfully purchased in test mode',
      data: {
        id: updatedUser._id.toString(),
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
        accountType: updatedUser.accountType,
      },
    };
  }
}

export const userService = new UserService();
