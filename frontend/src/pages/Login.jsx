import { useNavigate } from 'react-router-dom'
import { useWallet } from '../context/WalletContext'
import { useAuth } from '../context/AuthContext'
import { motion } from 'framer-motion'
import { ArrowRight, AlertCircle } from 'lucide-react'
import { useState } from 'react'

export default function Login() {
  const navigate = useNavigate()
  const { connectWallet, account } = useWallet()
  const { login, error: authError } = useAuth()
  const [localError, setLocalError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleConnect = async () => {
    try {
      setLocalError(null)
      setIsLoading(true)

      // Check if MetaMask is installed
      if (!window.ethereum) {
        setLocalError('MetaMask is not installed. Please install it from https://metamask.io')
        return
      }

      const connectedAccount = await connectWallet()
      if (connectedAccount) {
        await login(connectedAccount)
        navigate('/')
      }
    } catch (error) {
      console.error('Login failed:', error)
      setLocalError(error.message || 'Failed to connect wallet. Make sure MetaMask is installed and unlocked.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-purple-900 to-dark-900 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo Section */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1 }}
            className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center"
          >
            <span className="text-3xl font-bold">⛓️</span>
          </motion.div>
          <h1 className="text-4xl font-bold gradient-text mb-2">CreatorChain</h1>
          <p className="text-gray-400">
            A decentralized platform where creators own their work
          </p>
        </div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-8"
        >
          {/* Title */}
          <h2 className="text-2xl font-bold mb-2">Welcome to CreatorChain</h2>
          <p className="text-gray-400 mb-8">
            Connect your wallet to get started with uploads, NFT minting, and monetization.
          </p>

          {/* Features */}
          <div className="space-y-3 mb-8">
            {[
              '🎨 Upload & Create NFTs',
              '💰 Earn from content licensing',
              '🔒 Decentralized ownership',
              '🌐 MetaMask integration',
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-center gap-3 text-sm text-gray-300"
              >
                <div className="w-2 h-2 rounded-full bg-primary-500" />
                <span>{feature}</span>
              </motion.div>
            ))}
          </div>

          {/* Error Message */}
          {(localError || authError) && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-red-500 bg-opacity-20 border border-red-500 border-opacity-50 rounded-lg flex gap-2 text-sm text-red-200"
            >
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <span>{localError || authError}</span>
            </motion.div>
          )}

          {/* Connect Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleConnect}
            disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>{isLoading ? '⏳ Connecting...' : '🦊 Connect MetaMask'}</span>
            {!isLoading && <ArrowRight size={20} />}
          </motion.button>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-white bg-opacity-10" />
            <span className="text-xs text-gray-500">Requirements</span>
            <div className="flex-1 h-px bg-white bg-opacity-10" />
          </div>

          {/* Requirements */}
          <ul className="text-xs text-gray-400 space-y-2 mb-6">
            <li>✓ MetaMask extension installed</li>
            <li>✓ Ethereum Sepolia testnet configured</li>
            <li>✓ Testnet ETH for transactions</li>
          </ul>

          {/* Footer */}
          <p className="text-xs text-gray-500 text-center">
            By connecting, you agree to our Terms of Service
          </p>
        </motion.div>

        {/* Footer Text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center text-gray-500 text-sm mt-8"
        >
          Supporting creators worldwide 🌍
        </motion.p>
      </motion.div>
    </div>
  )
}
