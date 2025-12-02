import { UserModel, type IUser } from '../models/user.model';

// This repository is responsible for all database operations
// related to authentication and users in auth context.
class AuthRepository {
  // Find a user by email (used for login and register checks).
  async findByEmail(email: string): Promise<IUser | null> {
    return UserModel.findOne({ email: email.toLowerCase() }).exec();
  }

  // Create a new user in the database.
  async createUser(data: {
    email: string;
    password: string;
    name: string;
  }): Promise<IUser> {
    const user = new UserModel({
      email: data.email.toLowerCase(),
      password: data.password,
      name: data.name,
    });

    return user.save();
  }

  // Save (or update) refresh token for a user.
  async saveRefreshToken(userId: string, refreshToken: string): Promise<void> {
    await UserModel.findByIdAndUpdate(
      userId,
      { refreshToken },
      { new: true },
    ).exec();
  }
  // Find user by id (used for refresh and other operations)
  async findById(id: string): Promise<IUser | null> {
    return UserModel.findById(id).exec();
  }

  // Find user by refresh token (to check if token is still valid)
  async findByRefreshToken(refreshToken: string): Promise<IUser | null> {
    return UserModel.findOne({ refreshToken }).exec();
  }

  // Clear refresh token on logout (revoking it)
  async clearRefreshToken(userId: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $unset: { refreshToken: 1 },
    }).exec();
  }
}
export const authRepository = new AuthRepository();
