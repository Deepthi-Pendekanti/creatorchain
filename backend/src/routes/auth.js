import express from 'express'
import {
  getNonce,
  verifySignature,
  getProfile,
  logout,
} from '../controllers/authController.js'
import { verifyToken } from '../middleware/auth.js'

const router = express.Router()

router.post('/nonce', getNonce)
router.post('/verify', verifySignature)
router.get('/profile', verifyToken, getProfile)
router.post('/logout', verifyToken, logout)

export default router
