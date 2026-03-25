import Content from '../models/Content.js'
import User from '../models/User.js'
import { calculateFileHash, formatAddress } from '../utils/crypto.js'
import { calculatePHash, findSimilarImages } from '../utils/pHash.js'
import crypto from 'crypto'

export const uploadContent = async (req, res) => {
  try {
    const { title, description, category, royalty, price } = req.body
    const creator = req.user.address

    // Validate required fields
    if (!title || !price) {
      return res.status(400).json({ message: 'Title and price are required' })
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file provided' })
    }

    // Validate price is a number
    const numPrice = parseFloat(price)
    if (isNaN(numPrice) || numPrice <= 0) {
      return res.status(400).json({ message: 'Price must be a positive number' })
    }

    // Calculate file hash for duplicate detection
    const fileHash = await calculateFileHash(req.file.buffer)

    // Check for duplicate
    const existingContent = await Content.findOne({ fileHash })
    if (existingContent) {
      return res.status(409).json({
        message: 'This content already exists',
        existingCreator: existingContent.creator,
      })
    }

    // Calculate perceptual hash for images to detect cropped/similar versions
    let pHash = null
    let similarityWarning = null
    const fileType = req.file.mimetype.split('/')[0]

    if (fileType === 'image') {
      try {
        pHash = await calculatePHash(req.file.buffer)

        // Find all existing images with pHash for comparison
        const existingImages = await Content.find(
          { pHash: { $exists: true, $ne: null } },
          { pHash: 1, creator: 1, title: 1 }
        ).catch(() => [])

        if (existingImages.length > 0) {
          // Get array of existing pHashes
          const existingHashes = existingImages.map(img => img.pHash)

          // Find similar images
          const similar = findSimilarImages(pHash, existingHashes)

          if (similar.length > 0) {
            const matchedImageIndex = similar[0].index
            const matchedImage = existingImages[matchedImageIndex]
            const similarity = similar[0].similarity

            similarityWarning = {
              detected: true,
              similarity: Math.round(similarity),
              warning: `⚠️ This image appears to be ${Math.round(similarity)}% similar to existing content by ${matchedImage.creator}`,
              existingContent: {
                id: matchedImage._id,
                title: matchedImage.title,
                creator: matchedImage.creator,
              },
            }
          }
        }
      } catch (pHashError) {
        // If pHash calculation fails, continue without similarity detection
        console.log('pHash calculation failed:', pHashError.message)
      }
    }

    // Simulate IPFS upload
    const ipfsHash = `Qm${crypto.randomBytes(20).toString('hex')}`

    // Create content record
    const content = await Content.create({
      title,
      description,
      category,
      creator: formatAddress(creator),
      ipfsHash,
      fileHash,
      pHash,
      fileType,
      fileSize: req.file.size,
      licensePrice: numPrice,
      royaltyPercentage: parseInt(royalty),
    })

    // Update user upload count
    await User.updateOne(
      { address: formatAddress(creator) },
      { $inc: { contentUploaded: 1 } }
    )

    res.status(201).json({
      message: 'Content uploaded successfully',
      content: {
        id: content._id,
        ipfsHash,
        fileHash,
        pHash,
        title: content.title,
      },
      ...(similarityWarning && { similarityWarning }),
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getContent = async (req, res) => {
  try {
    const { id } = req.params

    const content = await Content.findById(id).populate('creator', '-settings')

    if (!content) {
      return res.status(404).json({ message: 'Content not found' })
    }

    // Increment views
    await Content.updateOne({ _id: id }, { $inc: { views: 1 } })

    res.json(content)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getAllContent = async (req, res) => {
  try {
    const { category, sort = '-createdAt', limit = 20, skip = 0 } = req.query

    const filter = { published: true }
    if (category && category !== 'all') {
      filter.category = category
    }

    const content = await Content.find(filter)
      .sort(sort)
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .catch(() => [])

    const total = await Content.countDocuments(filter).catch(() => 0)

    res.json({
      content: content || [],
      total: total || 0,
      pages: Math.ceil((total || 0) / parseInt(limit)),
    })
  } catch (error) {
    console.error('Content getAllContent error:', error)
    res.json({
      content: [],
      total: 0,
      pages: 0,
    })
  }
}

export const getMyContent = async (req, res) => {
  try {
    const creator = req.user?.address

    if (!creator) {
      return res.status(401).json({ message: 'User not authenticated' })
    }

    const content = await Content.find({ creator: formatAddress(creator) })
      .sort('-createdAt')
      .catch(() => [])

    res.json(content || [])
  } catch (error) {
    console.error('Content getMyContent error:', error)
    res.json([])
  }
}

export const deleteContent = async (req, res) => {
  try {
    const { id } = req.params
    const creator = req.user.address

    const content = await Content.findById(id)

    if (!content) {
      return res.status(404).json({ message: 'Content not found' })
    }

    if (content.creator !== formatAddress(creator)) {
      return res.status(403).json({ message: 'Unauthorized' })
    }

    await Content.deleteOne({ _id: id })

    // Update user count
    await User.updateOne(
      { address: formatAddress(creator) },
      { $inc: { contentUploaded: -1 } }
    )

    res.json({ message: 'Content deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
