import { Router } from 'express'
import {
  getMe,
  login,
  logout,
  register,
} from '../controllers/authController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { authRateLimiter } from '../middleware/rateLimiters.js'

const router = Router()

router.post('/register', authRateLimiter, register)
router.post('/login', authRateLimiter, login)
router.post('/logout', logout)
router.get('/me', requireAuth, getMe)

export default router
