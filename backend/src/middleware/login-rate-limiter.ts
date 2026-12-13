import { rateLimit } from "express-rate-limit";

export function createLoginRateLimiter() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_request, response) => {
      response
        .status(429)
        .json({ error: "Too many login attempts. Please try again later." });
    },
  });
}
