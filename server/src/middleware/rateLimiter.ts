import rateLimit from "express-rate-limit";

// ponytail: default in-memory store works for a single Node process;
// swap in rate-limit-redis when running multiple replicas.
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 240,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many requests. Please slow down and try again.",
    },
  },
});

export const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 8,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "TOO_MANY_ATTEMPTS",
      message: "Wait one minute before retrying.",
    },
  },
});
