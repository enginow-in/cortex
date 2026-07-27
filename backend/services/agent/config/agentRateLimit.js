import redis from "../../../shared/redis/redis.js";



const LIMITS = {
  chat: 20,
  coding: 5,
  pdf: 5,
  ppt: 5,
  image: 3,
  search:5
};

const WINDOW_SECONDS = 60;

// Atomic increment-and-expire. The previous implementation did INCR then a
// separate EXPIRE only when count === 1; if the process/connection dropped
// between the two commands (or that single EXPIRE was lost), the key was left
// with no TTL and never reset — locking the user out with a permanent 429.
//
// Redis runs each script atomically, so INCR + EXPIRE happen as one unit. We
// also defensively re-assert the TTL whenever it is missing (< 0), which heals
// any key that somehow lost its expiry. Returns { count, ttl }.
const INCR_WITH_TTL = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
end
local ttl = redis.call('TTL', KEYS[1])
if ttl < 0 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {current, ttl}
`;

export const checkAgentLimit = async (userId, agent) => {

  const max = LIMITS[agent] ?? LIMITS.chat;

  const key = `rate:${agent}:${userId}`;

  let count;
  let ttl;

  try {
    const result = await redis.eval(INCR_WITH_TTL, 1, key, WINDOW_SECONDS);
    count = Number(result[0]);
    ttl = Number(result[1]);
  } catch (err) {
    // Fail open: a Redis fault must never break a paid generation. Match the
    // gateway limiter's behaviour of logging and allowing the request through.
    console.log("Agent rate limiter error:", err.message);
    return { remaining: max, limit: max };
  }

  if (count > max) {

    const minutes = Math.floor(ttl / 60);
    const seconds = ttl % 60;

    const time =
      minutes > 0
        ? `${minutes}m ${seconds}s`
        : `${seconds}s`;

    const error = new Error(
      `Rate limit exceeded for ${agent}.`
    );

    error.status = 429;

    error.data = {
      success: false,
      agent,
      limit: max,
      remainingTime: ttl,
      retryAfter: time,
      message: `You have reached the ${agent} limit (${max} requests/minute). Try again in ${time}.`
    };

    throw error;
  }

  return {
    remaining: max - count,
    limit: max
  };
};
