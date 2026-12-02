import mongoose from 'mongoose';
import { config } from './config';

export const connectToDatabase = async () => {
  try {
    await mongoose.connect(config.mongoUri);
  } catch (error) {
    // Log the connection error without stopping the application.
    console.error('Failed to connect to MongoDB');
    console.error(error);
  }
};
