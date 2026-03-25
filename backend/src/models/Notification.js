import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: String, // wallet address
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['earning', 'purchase', 'follower', 'like', 'share', 'comment', 'system'],
      required: true,
    },
    title: String,
    message: String,
    link: String,
    relatedUser: String, // wallet address of related user
    relatedContent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Content',
    },
    relatedNFT: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NFT',
    },
    read: {
      type: Boolean,
      default: false,
    },
    data: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
)

notificationSchema.index({ user: 1, createdAt: -1 })

export default mongoose.model('Notification', notificationSchema)
