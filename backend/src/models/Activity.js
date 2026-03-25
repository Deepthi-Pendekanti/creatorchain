import mongoose from 'mongoose'

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: String, // wallet address
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['like', 'purchase', 'view', 'share', 'comment', 'follow'],
      required: true,
    },
    contentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Content',
    },
    target: {
      type: String, // wallet address or user being followed
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
)

// Compound index for efficient queries
activitySchema.index({ user: 1, timestamp: -1 })
activitySchema.index({ type: 1, timestamp: -1 })
activitySchema.index({ contentId: 1, timestamp: -1 })
activitySchema.index({ target: 1, timestamp: -1 })

const Activity = mongoose.model('Activity', activitySchema)

export default Activity
