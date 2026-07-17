import redis from "../../shared/redis/redis.js";

// Redis-backed fixed-window rate limiter for the gateway. Keyed by client IP and
// a scope label so different route groups (e.g. public auth vs. general API) can
// have independent budgets. Fails open: if Redis is unavailable the request is
// allowed through rather than taking the whole gateway down.
export const rateLimit = ({
  windowSeconds = 60,
  max = 120,
  scope = "global"
} = {}) => {

  return async (req, res, next) => {

    try {

      const ip =
        req.ip ||
        req.headers["x-forwarded-for"] ||
        req.socket?.remoteAddress ||
        "unknown";

      const key = `gw-rate:${scope}:${ip}`;

      const count = await redis.incr(key);

      if (count === 1) {
        await redis.expire(key, windowSeconds);
      }

      if (count > max) {

        const ttl = await redis.ttl(key);
        const retryAfter = ttl > 0 ? ttl : windowSeconds;

        res.setHeader("Retry-After", retryAfter);

        return res.status(429).json({
          success: false,
          message: `Too many requests. Please try again in ${retryAfter}s.`
        });

      }

      next();

    } catch (err) {

      console.log("Gateway rate limiter error:", err.message);
      next();

    }

  };

};
