import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campusvoice');
    console.log(`[MongoDB] Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Connection error: ${error.message}`);
    // In dev / test when MongoDB daemon might not be running locally, log and avoid hard crash
    console.warn('[MongoDB] Running with connection warning. Ensure MongoDB is active on mongodb://127.0.0.1:27017');
    return null;
  }
};
