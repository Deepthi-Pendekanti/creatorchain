import express from 'express'
import {
  getNotifications,
  markAsRead,
  deleteNotification,
  markAllAsRead,
} from '../controllers/notificationController.js'
import { verifyToken } from '../middleware/auth.js'

const router = express.Router()

router.get('/', verifyToken, getNotifications)
router.put('/:id/read', verifyToken, markAsRead)
router.delete('/:id', verifyToken, deleteNotification)
router.post('/mark-all-read', verifyToken, markAllAsRead)

export default router
