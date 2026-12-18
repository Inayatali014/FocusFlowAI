import { rateLimit } from 'express-rate-limit'

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message:
      'Too many authentication attempts from this IP. Please try again in 15 minutes.',
  },
})
