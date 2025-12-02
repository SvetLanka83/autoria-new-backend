import mongoose from 'mongoose';
import { config } from './config';

// This function tries to connect to MongoDB using Mongoose.
// For now, if the connection fails, we only log the error
// but we DO NOT stop the application. This allows us to
// continue backend development even without a running DB.
export const connectToDatabase = async () => {
  try {
    await mongoose.connect(config.mongoUri);
  } catch (error) {
    console.error('Failed to connect to MongoDB');
    console.error(error);

    // IMPORTANT:
    // We do NOT call process.exit(1) here now.
    // That means the server will still start,
    // but any real DB operations will fail later.
  }
};
