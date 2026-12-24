import { Router } from 'express'
import {
  deleteScheduledTask,
  getAiStatus,
  getConflicts,
  getDay,
  getPreferences,
  getWeek,
  patchPreferences,
  patchScheduledTask,
  patchTimeBlock,
  postAiAssistant,
  postAiDailyPlan,
  postAiReschedule,
  postAiResolveConflicts,
  postAiSuggestSlot,
  postAiWeeklyPlan,
  postApplyProposal,
  postScheduledTask,
  postTimeBlock,
  removeTimeBlock,
} from '../controllers/plannerController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { aiRateLimiter } from '../middleware/rateLimiters.js'

const router = Router()

router.use(requireAuth)

// Preferences & Views
router.get('/preferences', getPreferences)
router.patch('/preferences', patchPreferences)
router.get('/day', getDay)
router.get('/week', getWeek)
router.get('/conflicts', getConflicts)

// Manual scheduled tasks
router.post('/scheduled-tasks', postScheduledTask)
router.patch('/scheduled-tasks/:blockId', patchScheduledTask)
router.delete('/scheduled-tasks/:blockId', deleteScheduledTask)

// Time blocks
router.post('/time-blocks', postTimeBlock)
router.patch('/time-blocks/:blockId', patchTimeBlock)
router.delete('/time-blocks/:blockId', removeTimeBlock)

// Gemini AI Planner Endpoints (rate limited)
router.get('/ai/status', getAiStatus)
router.post('/ai/daily-plan', aiRateLimiter, postAiDailyPlan)
router.post('/ai/weekly-plan', aiRateLimiter, postAiWeeklyPlan)
router.post('/ai/suggest-slot', aiRateLimiter, postAiSuggestSlot)
router.post('/ai/reschedule', aiRateLimiter, postAiReschedule)
router.post('/ai/resolve-conflicts', aiRateLimiter, postAiResolveConflicts)
router.post('/ai/assistant', aiRateLimiter, postAiAssistant)

// Apply user-approved proposal
router.post('/proposals/apply', postApplyProposal)

export default router
