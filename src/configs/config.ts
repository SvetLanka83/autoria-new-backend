import dotenv from 'dotenv';

dotenv.config();

const jwtAccessSecret = process.env.JWT_ACCESS_SECRET;
const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;

if (!jwtAccessSecret?.trim() || !jwtRefreshSecret?.trim()) {
  throw new Error(
    'JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be configured',
  );
}

export const config = {
  port: process.env.PORT || 3000,

  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/autoria-new',

  jwtAccessSecret,
  jwtRefreshSecret,

  jwtAccessLifetime: '15m' as const,
  jwtRefreshLifetime: '7d' as const,

  mockEmailEnabled: process.env.MOCK_EMAIL_ENABLED !== 'false',

  emailUser: process.env.EMAIL_USER || '',
  emailPassword: process.env.EMAIL_PASSWORD || '',

  adminEmail: process.env.ADMIN_EMAIL || 'admin@example.com',
  managerEmail: process.env.MANAGER_EMAIL || 'manager@example.com',
};
