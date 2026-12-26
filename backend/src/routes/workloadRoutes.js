import { Router } from 'express'
import {
  getAiStatus,
  getWorkload,
  postGenerateWorkloadAi,
} from '../controllers/workloadController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { aiRateLimiter } from '../middleware/rateLimiters.js'

const router = Router()

router.use(requireAuth)

router.get('/ai/status', getAiStatus)
router.post('/ai/insights', aiRateLimiter, postGenerateWorkloadAi)
router.get('/', getWorkload)

export default router
