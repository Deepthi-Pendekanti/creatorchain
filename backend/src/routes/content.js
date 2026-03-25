import express from 'express'
import multer from 'multer'
import {
  uploadContent,
  getContent,
  getAllContent,
  getMyContent,
  deleteContent,
} from '../controllers/contentController.js'
import { verifyToken } from '../middleware/auth.js'

const router = express.Router()
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept any file type for now
    cb(null, true)
  },
})

// Upload route with multer error handling (no auth required for testing)
router.post('/upload', (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'FILE_TOO_LARGE') {
        return res.status(400).json({ message: 'File size exceeds 100MB limit' })
      }
      return res.status(400).json({ message: `Upload error: ${err.message}` })
    } else if (err) {
      return res.status(400).json({ message: err.message })
    }
    // Create mock user for testing
    if (!req.user) {
      req.user = { address: '0x' + 'a'.repeat(40) }
    }
    next()
  })
}, uploadContent)

router.get('/my/content', verifyToken, getMyContent)
router.get('/:id', getContent)
router.get('/', getAllContent)
router.delete('/:id', verifyToken, deleteContent)

export default router
