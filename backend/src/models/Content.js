import mongoose from 'mongoose'

const contentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: String,
    creator: {
      type: String, // wallet address
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['art', 'music', 'video', 'photography', 'writing', 'other'],
      default: 'art',
    },
    ipfsHash: {
      type: String,
      required: true,
    },
    fileHash: {
      type: String,
      required: true,
      // Removed unique constraint to allow duplicate uploads
    },
    pHash: {
      type: String, // Perceptual hash for image similarity detection
      sparse: true,
    },
    fileType: {
      type: String,
      enum: ['image', 'video', 'audio', 'other'],
    },
    fileSize: Number,
    duration: Number, // for video/audio in seconds
    thumbnail: String,
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: [String], // wallet addresses of users who liked
      default: [],
    },
    shares: {
      type: Number,
      default: 0,
    },
    nftTokenId: String,
    nftContractAddress: String,
    royaltyPercentage: {
      type: Number,
      default: 10,
    },
    licensePrice: {
      type: Number, // in ETH
      required: true,
    },
    payPerUsePrice: {
      type: Number, // in ETH
    },
    nftPrice: {
      type: Number, // in ETH
    },
    totalEarnings: {
      type: Number,
      default: 0,
    },
    usageCount: {
      type: Number,
      default: 0,
    },
    published: {
      type: Boolean,
      default: true,
    },
    minted: {
      type: Boolean,
      default: false,
    },
    transactionHash: String,
    metadata: {
      width: Number,
      height: Number,
      duration: Number,
      bitrate: String,
    },
  },
  { timestamps: true }
)

// Index for duplicate detection
contentSchema.index({ fileHash: 1 })
contentSchema.index({ creator: 1 })

export default mongoose.model('Content', contentSchema)
