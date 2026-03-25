import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    address: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    username: {
      type: String,
      sparse: true,
      unique: true,
    },
    email: {
      type: String,
      sparse: true,
    },
    avatar: String,
    bio: String,
    website: String,
    followers: {
      type: [String], // Array of wallet addresses
      default: [],
    },
    following: {
      type: [String],
      default: [],
    },
    verified: {
      type: Boolean,
      default: false,
    },
    ens: String,
    totalEarnings: {
      type: Number,
      default: 0,
    },
    nftsCreated: {
      type: Number,
      default: 0,
    },
    contentUploaded: {
      type: Number,
      default: 0,
    },
    socialLinks: {
      twitter: String,
      instagram: String,
      discord: String,
    },
    settings: {
      defaultRoyalty: {
        type: Number,
        default: 10,
      },
      allowMessages: {
        type: Boolean,
        default: true,
      },
      makeProfilePublic: {
        type: Boolean,
        default: true,
      },
    },
    walletBalance: {
      balanceEth: {
        type: Number,
        default: 0,
      },
      balanceWei: {
        type: String,
        default: '0',
      },
      lastUpdated: {
        type: Date,
        default: Date.now,
      },
    },
  },
  { timestamps: true }
)

export default mongoose.model('User', userSchema)
