import redis from "../../shared/redis/redis.js";

export const rateLimiter = async (req, res, next) => {
  const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress;
  const key = `rate-limit:${ip}`;
  const LIMIT = 100; // max requests
  const WINDOW_SECONDS = 900; // 15 minutes

  try {
    const requests = await redis.incr(key);

    if (requests === 1) {
      await redis.expire(key, WINDOW_SECONDS);
    }

    if (requests > LIMIT) {
      return res.status(429).json({
        success: false,
        message: "Too many requests from this IP. Please try again after 15 minutes."
      });
    }

    next();
  } catch (error) {
    console.error("Rate Limiter Error:", error);
    // Fail-open: on redis failure, allow request to go through
    next();
  }
};
