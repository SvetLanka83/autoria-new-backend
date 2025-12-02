import dotenv from 'dotenv';

// Load environment variables from .env file into process.env
dotenv.config();

// This object holds all important configuration values for the app.
// We read them from environment variables (or use default values).
export const config = {
    // Port for HTTP server
    port: process.env.PORT || 3000,

    // MongoDB connection URI
    mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/autoria-new',

    // Secrets for JWT token signing (access and refresh tokens)
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
};
