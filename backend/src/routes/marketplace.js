import express from 'express'
import {
  getMarketplace,
  buyLicense,
  buyNFT,
  getFilters,
} from '../controllers/marketplaceController.js'
import { verifyToken } from '../middleware/auth.js'

const router = express.Router()

router.get('/filters', getFilters)
router.get('/', getMarketplace)
router.post('/buy-license', verifyToken, buyLicense)
router.post('/buy-nft', verifyToken, buyNFT)

export default router
