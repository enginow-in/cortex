import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

// `REDIS_URL` is required. If it is missing, ioredis silently connects to
// localhost:6379, which hides misconfiguration until the first command fails
// in an unexpected environment. Warn loudly and fall back to an explicit URL.
const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

if (!process.env.REDIS_URL) {
  console.warn(
    "⚠️  REDIS_URL is not set — falling back to redis://localhost:6379"
  );
}

const redis = new Redis(REDIS_URL, {
  // Bounded exponential backoff so an outage doesn't hammer Redis or retry forever.
  retryStrategy(times) {
    return Math.min(times * 200, 5000);
  },
  // Fail commands fast during an outage instead of queueing them indefinitely.
  maxRetriesPerRequest: 3,
  reconnectOnError(err) {
    // Force a reconnect on READONLY errors (e.g. after a primary/replica failover).
    return err.message.includes("READONLY");
  }
});

redis.on("connect", () => {
  console.log("✅ Redis connecting...");
});

redis.on("ready", () => {
  console.log("✅ Redis ready");
});

redis.on("reconnecting", (delay) => {
  console.warn(`♻️  Redis reconnecting in ${delay}ms`);
});

redis.on("end", () => {
  console.warn("⚠️  Redis connection closed");
});

// CRITICAL: ioredis is an EventEmitter. An "error" event with no listener is
// re-thrown by Node as an uncaught exception and crashes the process. Since
// this client is a singleton shared by the gateway and every service, a single
// transient Redis fault would otherwise take down the whole fleet. Log and
// swallow here so faults degrade gracefully and reconnection can recover.
redis.on("error", (err) => {
  console.error("Redis error:", err.message);
});

export default redis;
