import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,

  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/autoria-new',

  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',

  jwtAccessLifetime: '15m' as const,
  jwtRefreshLifetime: '7d' as const,
};
