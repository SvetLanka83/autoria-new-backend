import { UserRole } from '../enums/role.enum';
import { ApiError } from '../errors/api-error';
import type { IUser } from '../interfaces/user.interface';
import { UserModel } from '../models/user.model';

class AuthRepository {
  async findByEmail(email: string): Promise<IUser | null> {
    return UserModel.findOne({
      email: email.toLowerCase(),
    }).exec();
  }

  async createUser(data: {
    email: string;
    password: string;
    name: string;
    role?: UserRole;
  }): Promise<IUser> {
    const user = new UserModel({
      email: data.email.toLowerCase(),
      password: data.password,
      name: data.name,
      role: data.role ?? UserRole.SELLER,
    });

    return user.save();
  }

  async findById(id: string): Promise<IUser | null> {
    return UserModel.findById(id).exec();
  }

  async saveRefreshToken(userId: string, refreshToken: string): Promise<void> {
    const result = await UserModel.updateOne(
      {
        _id: userId,
        isBlocked: { $ne: true },
      },
      {
        $set: { refreshToken },
      },
    ).exec();

    if (result.matchedCount === 0) {
      throw ApiError.forbidden('Account is blocked or unavailable');
    }
  }

  async rotateRefreshToken(
    userId: string,
    oldToken: string,
    newToken: string,
  ): Promise<boolean> {
    const result = await UserModel.updateOne(
      {
        _id: userId,
        refreshToken: oldToken,
        isBlocked: { $ne: true },
      },
      {
        $set: { refreshToken: newToken },
      },
    ).exec();

    return result.modifiedCount === 1;
  }

  async clearRefreshToken(userId: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $unset: { refreshToken: 1 },
    }).exec();
  }
}

export const authRepository = new AuthRepository();
