import { Router } from 'express'
import {
  getProfile,
  updateProfile,
} from '../controllers/userController.js'
import {
  requireAuth,
  requireOwnership,
} from '../middleware/authMiddleware.js'

const router = Router()

router.use(requireAuth)

router.get('/profile', getProfile)
router.patch('/profile', updateProfile)

// Explicit ownership-checked routes to block cross-user access/modification
router.get('/:id', requireOwnership('id'), getProfile)
router.patch('/:id', requireOwnership('id'), updateProfile)

export default router
