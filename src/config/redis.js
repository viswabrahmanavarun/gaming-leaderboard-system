require("dotenv").config();
const Redis = require("ioredis");

/**
 * Redis Configuration
 * Works for:
 * - Local (127.0.0.1)
 * - Docker (redis)
 * - Production (env-based)
 */

const redis = new Redis({
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: process.env.REDIS_PORT
    ? parseInt(process.env.REDIS_PORT)
    : 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  tls: process.env.REDIS_HOST && process.env.REDIS_HOST !== "127.0.0.1" && process.env.REDIS_HOST !== "redis" ? {} : undefined,

  maxRetriesPerRequest: null,

  retryStrategy(times) {
    const delay = Math.min(times * 50, 2000);
    console.log(`Retrying Redis connection in ${delay}ms`);
    return delay;
  },
});

/**
 * Redis Events
 */

redis.on("connect", () => {
  console.log("Connected to Redis");
});

redis.on("ready", () => {
  console.log("Redis is ready");
});

redis.on("error", (err) => {
  console.error("Redis error:", err.message);
});

redis.on("close", () => {
  console.warn("Redis connection closed");
});

redis.on("reconnecting", () => {
  console.log("Reconnecting to Redis...");
});

/**
 * Graceful shutdown
 */
process.on("SIGINT", async () => {
  console.log("Closing Redis connection...");
  await redis.quit();
  process.exit(0);
});

module.exports = redis;