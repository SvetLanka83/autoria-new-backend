import bcrypt from 'bcrypt';

import { UserRole } from '../enums/role.enum';
import { ApiError } from '../errors/api-error';
import type { AuthUserPayload } from '../interfaces/auth.interface';
import type { RegisteredUserData } from '../interfaces/user.interface';
import { authRepository } from '../repositories/auth.repository';
import { tokenService } from './token.service';
import { roleRepository } from '../repositories/role.repository';

class AuthService {
  public async register(
    email: string,
    password: string,
    name: string,
    role: string = UserRole.SELLER,
  ): Promise<RegisteredUserData> {
    const existingUser = await authRepository.findByEmail(email);

    if (existingUser) {
      throw ApiError.conflict('User with this email already exists');
    }
    const existingRole = await roleRepository.findByName(role);

    if (!existingRole) {
      throw ApiError.badRequest('Role not found');
    }

    // Hash the password before saving the user.
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await authRepository.createUser({
      email,
      password: hashedPassword,
      name,
      role,
    });

    // Return user data without the password.
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      accountType: user.accountType,
    };
  }

  public async registerResponse(
    email: string,
    password: string,
    name: string,
    role: string = UserRole.SELLER,
  ) {
    const user = await this.register(email, password, name, role);

    return {
      success: true,
      data: user,
    };
  }

  public async login(email: string, password: string) {
    const user = await authRepository.findByEmail(email);

    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    if (user.isBlocked) {
      throw ApiError.forbidden('Your account is blocked');
    }

    const userId = user._id.toString();

    const tokens = tokenService.generateTokens({
      userId,
      role: user.role,
      accountType: user.accountType,
    });

    // Store the refresh token for future token renewal.
    await authRepository.saveRefreshToken(userId, tokens.refreshToken);

    return {
      success: true,
      data: tokens,
    };
  }

  public getMe(user: AuthUserPayload) {
    return {
      success: true,
      data: user,
    };
  }

  public async refreshTokens(user: AuthUserPayload, refreshToken: string) {
    const tokens = tokenService.generateTokens(user);

    // Replace the old refresh token to prevent its reuse.
    const rotated = await authRepository.rotateRefreshToken(
      user.userId,
      refreshToken,
      tokens.refreshToken,
    );

    if (!rotated) {
      throw ApiError.unauthorized('Refresh token is not valid or revoked');
    }

    return {
      success: true,
      data: tokens,
    };
  }

  public async logout(userId: string) {
    // Revoke the refresh token to prevent further token renewal.
    await authRepository.clearRefreshToken(userId);

    return {
      success: true,
      message: 'Logged out successfully',
    };
  }
}

export const authService = new AuthService();
