import mongoose from 'mongoose';
import { config } from './config';

export const connectToDatabase = async () => {
  try {
    await mongoose.connect(config.mongoUri);
  } catch (error) {
    console.error('Failed to connect to MongoDB');
    console.error(error);
    process.exit(1);
  }
};
