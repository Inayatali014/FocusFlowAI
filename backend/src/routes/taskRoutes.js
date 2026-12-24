import { Router } from 'express'
import {
  createNewTask,
  createSubtask,
  editSubtask,
  editTask,
  getAiStatus,
  getSummary,
  getTask,
  listTasks,
  patchTaskStatus,
  removeSubtask,
  removeTask,
  suggestTaskAttributes,
} from '../controllers/taskController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { aiRateLimiter } from '../middleware/rateLimiters.js'

const router = Router()

router.use(requireAuth)

// Static routes must precede dynamic /:taskId routes
router.get('/summary', getSummary)
router.get('/ai/status', getAiStatus)
router.post('/ai/suggest', aiRateLimiter, suggestTaskAttributes)

router.get('/', listTasks)
router.post('/', createNewTask)
router.get('/:taskId', getTask)
router.patch('/:taskId', editTask)
router.patch('/:taskId/status', patchTaskStatus)
router.delete('/:taskId', removeTask)

router.post('/:taskId/subtasks', createSubtask)
router.patch('/:taskId/subtasks/:subtaskId', editSubtask)
router.delete('/:taskId/subtasks/:subtaskId', removeSubtask)

export default router
