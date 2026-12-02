import { UserModel } from '../models/user.model';
import { UserRole } from '../enums/role.enum';
import { AccountType } from '../enums/account-type.enum';
import { ApiError } from '../errors/api-error';
import { authService } from './auth.service';
import { paymentService } from './payment.service';

class UserService {
  public async getAllUsers() {
    // Exclude sensitive data from the response.
    const users = await UserModel.find()
      .select('-password -refreshToken -__v')
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: users,
    };
  }

  public async blockUser(id: string) {
    const user = await UserModel.findById(id);

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    if (user.role === UserRole.ADMIN || user.role === UserRole.MANAGER) {
      throw ApiError.forbidden('You cannot block this user');
    }

    if (user.isBlocked) {
      throw ApiError.badRequest('User is already blocked');
    }

    user.isBlocked = true;

    // Revoke the refresh token when blocking the account.
    user.refreshToken = null;

    await user.save();

    return {
      success: true,
      message: 'User successfully blocked',
      data: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        isBlocked: user.isBlocked,
      },
    };
  }

  public async unblockUser(id: string) {
    const user = await UserModel.findById(id);

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    if (!user.isBlocked) {
      throw ApiError.badRequest('User is not blocked');
    }

    user.isBlocked = false;
    user.refreshToken = null;

    await user.save();

    return {
      success: true,
      message: 'User successfully unblocked',
      data: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        isBlocked: user.isBlocked,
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
    const paymentSuccessful =
      await paymentService.processPayment(simulateSuccess);

    if (!paymentSuccessful) {
      throw ApiError.badRequest('Payment failed');
    }

    // Atomically upgrade the account to prevent concurrent upgrades.
    const updatedUser = await UserModel.findOneAndUpdate(
      {
        _id: userId,
        role: UserRole.SELLER,
        accountType: AccountType.BASIC,
        isBlocked: false,
      },
      {
        $set: { accountType: AccountType.PREMIUM },
      },
      { new: true },
    );

    if (!updatedUser) {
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
