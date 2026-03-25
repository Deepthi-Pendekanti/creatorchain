import express from 'express'
import {
  getStats,
  getEarnings,
  getActivity,
  getEarningsTrend,
} from '../controllers/dashboardController.js'
import { verifyToken } from '../middleware/auth.js'

const router = express.Router()

router.get('/stats', verifyToken, getStats)
router.get('/earnings', verifyToken, getEarnings)
router.get('/activity', verifyToken, getActivity)
router.get('/earnings-trend', verifyToken, getEarningsTrend)

export default router
