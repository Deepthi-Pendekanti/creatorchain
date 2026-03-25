import mongoose from 'mongoose'

const nftSchema = new mongoose.Schema(
  {
    tokenId: {
      type: String,
      required: true,
      unique: true,
    },
    contractAddress: {
      type: String,
      required: true,
    },
    creator: {
      type: String, // wallet address
      required: true,
      index: true,
    },
    owner: {
      type: String,
      default: null,
    },
    contentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Content',
    },
    title: String,
    description: String,
    image: String,
    ipfsHash: String,
    price: Number, // in ETH
    royaltyPercentage: Number,
    category: {
      type: String,
      enum: ['art', 'music', 'video', 'photography', 'writing', 'other'],
      default: 'art',
    },
    totalSales: {
      type: Number,
      default: 0,
    },
    totalEarnings: {
      type: Number,
      default: 0,
    },
    likes: {
      type: [String],
      default: [],
    },
    views: {
      type: Number,
      default: 0,
    },
    purchaseHistory: [
      {
        buyer: String,
        price: Number,
        timestamp: Date,
        transactionHash: String,
      },
    ],
    listings: [
      {
        seller: String,
        price: Number,
        active: Boolean,
        createdAt: Date,
      },
    ],
    transactionHash: String,
    blockNumber: Number,
    mintedAt: Date,
    metadata: {
      attributes: [
        {
          trait: String,
          value: String,
        },
      ],
    },
  },
  { timestamps: true }
)

nftSchema.index({ creator: 1 })
nftSchema.index({ tokenId: 1 })

export default mongoose.model('NFT', nftSchema)
