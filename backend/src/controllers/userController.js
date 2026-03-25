import User from '../models/User.js'
import { formatAddress } from '../utils/crypto.js'
import blockchainService from '../services/blockchainService.js'

export const getProfile = async (req, res) => {
  try {
    const { address } = req.params

    const user = await User.findOne({ address: formatAddress(address) })

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const address = req.user.address
    const updates = req.body

    // Whitelist allowed fields
    const allowedFields = [
      'username',
      'email',
      'avatar',
      'bio',
      'website',
      'socialLinks',
      'settings',
    ]
    const filteredUpdates = {}
    allowedFields.forEach((field) => {
      if (field in updates) {
        filteredUpdates[field] = updates[field]
      }
    })

    const user = await User.findOneAndUpdate(
      { address: formatAddress(address) },
      filteredUpdates,
      { new: true, runValidators: true }
    )

    res.json({ message: 'Profile updated', user })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const follow = async (req, res) => {
  try {
    const follower = req.user.address
    const { userId: followingAddress } = req.params

    if (formatAddress(follower) === formatAddress(followingAddress)) {
      return res.status(400).json({ message: 'Cannot follow yourself' })
    }

    // Add to follower's following list
    await User.updateOne(
      { address: formatAddress(follower) },
      { $addToSet: { following: formatAddress(followingAddress) } }
    )

    // Add to user's followers list
    await User.updateOne(
      { address: formatAddress(followingAddress) },
      { $addToSet: { followers: formatAddress(follower) } }
    )

    res.json({ message: 'Followed successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const unfollow = async (req, res) => {
  try {
    const follower = req.user.address
    const { userId: followingAddress } = req.params

    await User.updateOne(
      { address: formatAddress(follower) },
      { $pull: { following: formatAddress(followingAddress) } }
    )

    await User.updateOne(
      { address: formatAddress(followingAddress) },
      { $pull: { followers: formatAddress(follower) } }
    )

    res.json({ message: 'Unfollowed successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getFollowers = async (req, res) => {
  try {
    const { address } = req.params

    const user = await User.findOne({ address: formatAddress(address) })

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    const followers = await User.find({
      address: { $in: user.followers },
    }).select('-settings')

    res.json(followers)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getFollowing = async (req, res) => {
  try {
    const { address } = req.params

    const user = await User.findOne({ address: formatAddress(address) })

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    const following = await User.find({
      address: { $in: user.following },
    }).select('-settings')

    res.json(following)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const searchCreators = async (req, res) => {
  try {
    const { q } = req.query

    if (!q || q.length < 2) {
      return res.json([])
    }

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { bio: { $regex: q, $options: 'i' } },
      ],
    })
      .limit(10)
      .select('-settings')

    res.json(users)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

/**
 * Get wallet balance from database (cached)
 */
export const getBalance = async (req, res) => {
  try {
    const { address } = req.params
    const formattedAddress = formatAddress(address)

    const user = await User.findOne({ address: formattedAddress })

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({
      address: formattedAddress,
      walletBalance: user.walletBalance || {
        balanceEth: 0,
        balanceWei: '0',
        lastUpdated: null,
      },
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

/**
 * Refresh balance from Ganache and update database
 */
export const refreshBalance = async (req, res) => {
  try {
    const formattedAddress = formatAddress(req.user.address)

    // Check if Ganache is running
    const isRunning = await blockchainService.isGanacheRunning()
    if (!isRunning) {
      return res.status(503).json({
        message: 'Ganache is not running',
        rpcUrl: process.env.ETHEREUM_RPC_URL,
      })
    }

    // Fetch balance from Ganache
    const balanceEth = await blockchainService.fetchBalanceFromGanache(
      formattedAddress
    )

    // Get balance in Wei for storage
    const balanceData = await blockchainService.getBalance(formattedAddress)

    // Update user document
    const user = await User.findOneAndUpdate(
      { address: formattedAddress },
      {
        walletBalance: {
          balanceEth,
          balanceWei: balanceData.balanceWei,
          lastUpdated: new Date(),
        },
      },
      { new: true, upsert: true }
    )

    console.log(
      `✅ Balance refreshed for ${formattedAddress}: ${balanceEth} ETH`
    )

    res.json({
      message: 'Balance refreshed from Ganache',
      address: formattedAddress,
      walletBalance: user.walletBalance,
    })
  } catch (error) {
    console.error('Balance refresh error:', error.message)
    res.status(500).json({
      message: 'Failed to refresh balance',
      error: error.message,
      rpcUrl: process.env.ETHEREUM_RPC_URL,
    })
  }
}

/**
 * Get balance directly from Ganache (real-time)
 */
export const getBalanceRealtime = async (req, res) => {
  try {
    const { address } = req.params
    const formattedAddress = formatAddress(address)

    // Check if Ganache is running
    const isRunning = await blockchainService.isGanacheRunning()
    if (!isRunning) {
      return res.status(503).json({
        message: 'Ganache is not running or not accessible',
        rpcUrl: process.env.ETHEREUM_RPC_URL,
      })
    }

    // Fetch balance from Ganache
    const balanceData = await blockchainService.getBalance(formattedAddress)

    res.json({
      message: 'Real-time balance from Ganache',
      ...balanceData,
    })
  } catch (error) {
    console.error('Real-time balance error:', error.message)
    res.status(500).json({
      message: 'Failed to fetch balance from Ganache',
      error: error.message,
      rpcUrl: process.env.ETHEREUM_RPC_URL,
    })
  }
}

/**
 * Check if user has sufficient balance
 */
export const checkSufficientBalance = async (req, res) => {
  try {
    const { address } = req.params
    const { minimumEth = 0.01 } = req.query
    const formattedAddress = formatAddress(address)

    const hasSufficientBalance =
      await blockchainService.validateSufficientBalance(
        formattedAddress,
        parseFloat(minimumEth)
      )

    res.json({
      address: formattedAddress,
      minimumRequired: minimumEth,
      hasSufficientBalance,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
