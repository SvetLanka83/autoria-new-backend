import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import { config } from '../configs/config';
import { UserRole } from '../enums/role.enum';
import { AccountType } from '../enums/account-type.enum';
import { ApiError } from '../errors/api-error';
import { authRepository } from '../repositories/auth.repository';

// This interface describes the structure of the tokens
// that the client receives after a successful login.
interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// This interface describes the user data that we return
// after a successful registration (without password).
interface RegisteredUserData {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  accountType: AccountType;
}

// This service contains all business logic related to authentication.
// It does NOT know anything about HTTP or Express (no req/res here),
// it works only with data and repositories.
class AuthService {
  // Register a new user.
  //
  // Steps:
  // 1. Check if user with this email already exists.
  // 2. Hash the plain password with bcrypt.
  // 3. Save the new user in the database via repository.
  // 4. Return user data (without password).
  async register(
    email: string,
    password: string,
    name: string,
  ): Promise<RegisteredUserData> {
    // Check if there is already a user with this email in DB
    const existingUser = await authRepository.findByEmail(email);

    if (existingUser) {
      // If user exists, we throw an ApiError with 400 status.
      // The global error middleware will send this to the client.
      throw ApiError.badRequest('User with this email already exists');
    }

    // Hash the password before storing it in the database.
    // "10" is the number of salt rounds (a common default).
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new user in the database using the repository.
    const user = await authRepository.createUser({
      email,
      password: hashedPassword,
      name,
    });

    // We use user._id.toString() because TypeScript does not know about
    // the "id" getter provided by Mongoose, but _id is always available.
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      accountType: user.accountType,
    };
  }

  // Login an existing user.
  //
  // Steps:
  // 1. Find user by email.
  // 2. Compare plain password with hashed password from DB.
  // 3. Generate access and refresh JWT tokens.
  // 4. Save refresh token in DB.
  // 5. Return both tokens to the client.
  async login(email: string, password: string): Promise<AuthTokens> {
    const user = await authRepository.findByEmail(email);

    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const userId = user._id.toString();

    const payload = {
      userId,
      role: user.role,
      accountType: user.accountType,
    };

    const accessToken = jwt.sign(payload, config.jwtAccessSecret, {
      expiresIn: '15m',
    });

    const refreshToken = jwt.sign({ userId }, config.jwtRefreshSecret, {
      expiresIn: '7d',
    });

    await authRepository.saveRefreshToken(userId, refreshToken);

    return { accessToken, refreshToken };
  }
  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    if (!refreshToken) {
      throw ApiError.unauthorized('Refresh token is required');
    }

    // Step 1: verify refresh token signature
    let payload: any;
    try {
      payload = jwt.verify(refreshToken, config.jwtRefreshSecret) as {
        userId: string;
        iat: number;
        exp: number;
      };
    } catch {
      throw ApiError.unauthorized('Invalid refresh token');
    }

    // Step 2: find user in database
    const user = await authRepository.findById(payload.userId);

    if (!user || user.refreshToken !== refreshToken) {
      // Either user not found, or token is not the same as stored in DB
      throw ApiError.unauthorized('Refresh token is not valid or revoked');
    }

    const userId = user._id.toString();

    // Prepare payload for access token
    const newPayload = {
      userId,
      role: user.role,
      accountType: user.accountType,
    };

    // Step 3: generate new tokens
    const accessToken = jwt.sign(newPayload, config.jwtAccessSecret, {
      expiresIn: '15m',
    });

    const newRefreshToken = jwt.sign({ userId }, config.jwtRefreshSecret, {
      expiresIn: '7d',
    });

    // Step 4: save new refresh token in DB (rotate token)
    await authRepository.saveRefreshToken(userId, newRefreshToken);

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  /**
   * Logout current user:
   * - simply clears refresh token in DB so it cannot be used anymore.
   */
  async logout(userId: string): Promise<void> {
    await authRepository.clearRefreshToken(userId);
  }
}
export const authService = new AuthService();
