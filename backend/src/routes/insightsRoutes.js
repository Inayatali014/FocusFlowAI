import { Router } from 'express'
import {
  getAiStatus,
  getInsights,
  postGenerateAiInsights,
} from '../controllers/insightsController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { aiRateLimiter } from '../middleware/rateLimiters.js'

const router = Router()

router.use(requireAuth)

router.get('/ai/status', getAiStatus)
router.post('/ai/generate', aiRateLimiter, postGenerateAiInsights)
router.get('/', getInsights)

export default router
