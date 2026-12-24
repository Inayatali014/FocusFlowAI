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

export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message:
      'Too many AI planning requests in a short period. Please wait a few minutes and try again.',
  },
})
