import mongoose from "mongoose";
import { env } from "./env.js";

/**
 * Connects to MongoDB using Mongoose and logs the connection status.
 */
export async function connectDB(): Promise<void> {
  try {
    const conn = await mongoose.connect(env.MONGO_URL);
    console.log(`MongoDB connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
}
