import express from 'express'
import {
  getProfile,
  updateProfile,
  follow,
  unfollow,
  getFollowers,
  getFollowing,
  searchCreators,
  getBalance,
  refreshBalance,
  getBalanceRealtime,
  checkSufficientBalance,
} from '../controllers/userController.js'
import { verifyToken } from '../middleware/auth.js'

const router = express.Router()

router.get('/search', searchCreators)
router.put('/profile', verifyToken, updateProfile)
router.post('/follow/:userId', verifyToken, follow)
router.delete('/follow/:userId', verifyToken, unfollow)
router.get('/:address/followers', getFollowers)
router.get('/:address/following', getFollowing)

// Balance routes
router.get('/balance/refresh', verifyToken, refreshBalance) // Refresh balance from Ganache
router.get('/balance/realtime/:address', getBalanceRealtime) // Get real-time balance from Ganache
router.get('/balance/check/:address', checkSufficientBalance) // Check if has sufficient balance
router.get('/balance/:address', getBalance) // Get cached balance from DB

// Profile must be last to avoid conflicts with other routes
router.get('/:address', getProfile)

export default router
