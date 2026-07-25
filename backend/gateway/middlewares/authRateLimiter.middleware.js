import redis from "../../shared/redis/redis.js";

// In-memory fallback cache for rate limiting when Redis is offline
const memoryCache = new Map();

// Helper to clean up memory cache periodically and prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of memoryCache.entries()) {
    if (value.expiresAt < now) {
      memoryCache.delete(key);
    }
  }
}, 60000); // clean up every minute

export const authRateLimiter = async (req, res, next) => {
  const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress;
  const key = `auth-rate-limit:${ip}`;
  const LIMIT = 5; // max 5 attempts
  const WINDOW_SECONDS = 900; // 15 minutes

  try {
    const requests = await redis.incr(key);

    if (requests === 1) {
      await redis.expire(key, WINDOW_SECONDS);
    }

    if (requests > LIMIT) {
      return res.status(429).json({
        success: false,
        message: "Too many login attempts from this IP. Please try again after 15 minutes."
      });
    }

    next();
  } catch (error) {
    console.error("⚠️ Redis auth rate limiter error, falling back to local memory rate limiting:", error.message);
    
    // In-memory rate limiting fallback
    const now = Date.now();
    let record = memoryCache.get(key);

    if (!record || record.expiresAt < now) {
      record = {
        count: 1,
        expiresAt: now + (WINDOW_SECONDS * 1000)
      };
      memoryCache.set(key, record);
    } else {
      record.count += 1;
    }

    if (record.count > LIMIT) {
      return res.status(429).json({
        success: false,
        message: "Too many login attempts. Local limit exceeded. Please try again after 15 minutes."
      });
    }

    next();
  }
};
