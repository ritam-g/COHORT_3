import { Redis } from "ioredis";
import { env } from "./env.js";

export const redis = new Redis(env.REDIS_URL, {
  lazyConnect: true,
});

redis.on("error", (error: Error) => {
  console.error("Redis error:", error.message);
});

/**
 * Connects to Redis and verifies responsiveness with a PING.
 */
export async function connectRedis(): Promise<void> {
  try {
    await redis.connect();
    const pong = await redis.ping();
    console.log(`Redis connected successfully (PING -> ${pong})`);
  } catch (error) {
    console.error("Redis connection failed:", error);
    process.exit(1);
  }
}
