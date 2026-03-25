import mongoose from 'mongoose'

const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['mint', 'purchase', 'license', 'royalty', 'transfer'],
      required: true,
    },
    from: String, // wallet address
    to: String,
    amount: Number, // in ETH
    tokenId: String,
    contentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Content',
    },
    nftId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NFT',
    },
    transactionHash: {
      type: String,
      unique: true,
    },
    blockHash: String,
    blockNumber: Number,
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'failed'],
      default: 'pending',
    },
    gasUsed: String,
    gasPrice: String,
    method: String, // 'buyNFT', 'buyLicense', 'payPerUse', etc.
    metadata: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
)

transactionSchema.index({ from: 1 })
transactionSchema.index({ to: 1 })
transactionSchema.index({ transactionHash: 1 })

export default mongoose.model('Transaction', transactionSchema)
