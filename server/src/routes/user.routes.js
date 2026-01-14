import { Router } from 'express'
import {
  deleteUserById,
  getUserById,
  listUsers,
  updateUserById,
} from '../controllers/user.controller.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, requireAdmin, listUsers)
router.get('/:id', requireAuth, requireAdmin, getUserById)
router.put('/:id', requireAuth, requireAdmin, updateUserById)
router.delete('/:id', requireAuth, requireAdmin, deleteUserById)

export default router
