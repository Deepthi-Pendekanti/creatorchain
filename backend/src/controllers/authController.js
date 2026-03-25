import User from '../models/User.js'
import Notification from '../models/Notification.js'
import { generateNonce, formatAddress, isValidEthereumAddress } from '../utils/crypto.js'
import { createToken } from '../middleware/auth.js'

export const getNonce = async (req, res) => {
  try {
    const { address } = req.body

    if (!isValidEthereumAddress(address)) {
      return res.status(400).json({ message: 'Invalid Ethereum address' })
    }

    const nonce = generateNonce()
    const hashedNonce = Buffer.from(nonce).toString('hex')

    // Store nonce temporarily (in production, use Redis with expiration)
    global.nonceStore = global.nonceStore || {}
    global.nonceStore[address.toLowerCase()] = {
      nonce: hashedNonce,
      timestamp: Date.now(),
    }

    res.json({ nonce: hashedNonce })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const verifySignature = async (req, res) => {
  try {
    const { address, signature, nonce } = req.body

    if (!isValidEthereumAddress(address)) {
      return res.status(400).json({ message: 'Invalid Ethereum address' })
    }

    // Verify nonce
    const storedNonce = global.nonceStore?.[address.toLowerCase()]
    if (!storedNonce || storedNonce.nonce !== nonce) {
      return res.status(401).json({ message: 'Invalid nonce' })
    }

    // In production, verify signature properly with ethers/web3
    // For demo, we'll accept it as valid
    delete global.nonceStore[address.toLowerCase()]

    // Find or create user
    let user = await User.findOne({ address: formatAddress(address) })
    if (!user) {
      user = await User.create({
        address: formatAddress(address),
        username: `creator_${Date.now()}`,
      })
    }

    // Create token
    const token = createToken(user.address)

    res.json({
      token,
      user: {
        address: user.address,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
      },
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getProfile = async (req, res) => {
  try {
    const address = req.user.address

    const user = await User.findOne({ address })

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const logout = (req, res) => {
  res.json({ message: 'Logged out successfully' })
}
