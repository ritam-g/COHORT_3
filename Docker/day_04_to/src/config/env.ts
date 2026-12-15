import "dotenv/config";

export const env = {
  PORT: Number(process.env.PORT) || 3000,
  MONGO_URL: process.env.MONGO_URL || "mongodb://localhost:27017/app",
  REDIS_URL: process.env.REDIS_URL || "redis://localhost:6379",
} as const;
