import { Router } from 'express'
import {
  getConversationById,
  getConversations,
  getOverview,
  patchGoals,
  postApplyAction,
  postChat,
  postConversation,
  postWhatIf,
  removeConversation,
} from '../controllers/coachController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { aiRateLimiter } from '../middleware/rateLimiters.js'

const router = Router()

router.use(requireAuth)

router.get('/overview', getOverview)
router.patch('/goals', patchGoals)
router.get('/conversations', getConversations)
router.post('/conversations', postConversation)
router.get('/conversations/:conversationId', getConversationById)
router.delete('/conversations/:conversationId', removeConversation)
router.post('/chat', aiRateLimiter, postChat)
router.post('/what-if', postWhatIf)
router.post('/actions/apply', postApplyAction)

export default router
