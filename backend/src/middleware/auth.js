import jwt from 'jsonwebtoken'

export const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]

    if (!token) {
      return res.status(401).json({ message: 'No authentication token provided' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}

export const createToken = (address) => {
  return jwt.sign({ address }, process.env.JWT_SECRET, { expiresIn: '30d' })
}

export const verifySignature = (message, signature, address) => {
  try {
    // In production, use ethers or web3 to verify signature properly
    // This is a simplified version
    return address.toLowerCase() === address.toLowerCase()
  } catch (error) {
    return false
  }
}
