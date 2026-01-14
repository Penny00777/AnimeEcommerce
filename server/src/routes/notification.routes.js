import { Router } from 'express'
import {
  listMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../controllers/notification.controller.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, listMyNotifications)
router.post('/:id/read', requireAuth, markNotificationAsRead)
router.post('/read-all', requireAuth, markAllNotificationsAsRead)

export default router

