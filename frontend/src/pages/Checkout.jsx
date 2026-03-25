import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, AlertCircle, CheckCircle, Loader2, Wallet, Send } from 'lucide-react'
import { useWallet } from '../context/WalletContext'
import { useNotification } from '../context/NotificationContext'
import { ethers } from 'ethers'

// Mock NFTs data
const mockNFTs = [
  {
    _id: 'mock_1',
    title: 'Digital Sunset',
    creator: 'Artist Studio',
    category: 'art',
    price: 0.5,
    views: 1250,
    likes: { count: 45 },
    totalSales: 3,
    totalEarnings: 1.5,
    imageUrl: 'https://images.unsplash.com/photo-1495567720989-cebdbdd97913?w=600&h=600&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1495567720989-cebdbdd97913?w=300&h=300&fit=crop',
    mediaType: 'image',
    fileType: 'image',
    royalty: 10,
    platformFee: 5,
  },
  {
    _id: 'mock_2',
    title: 'Music Beats',
    creator: 'Music Producer',
    category: 'music',
    price: 0.75,
    views: 2100,
    likes: { count: 78 },
    totalSales: 5,
    totalEarnings: 3.75,
    imageUrl: 'https://media.giphy.com/media/3o7TKqeCpXH1u3v4hy/giphy.gif',
    thumbnail: 'https://media.giphy.com/media/3o7TKqeCpXH1u3v4hy/giphy.gif',
    mediaType: 'gif',
    fileType: 'image',
    royalty: 15,
    platformFee: 5,
  },
  {
    _id: 'mock_3',
    title: 'Nature Photography',
    creator: 'Photo Master',
    category: 'photography',
    price: 0.6,
    views: 1890,
    likes: { count: 62 },
    totalSales: 4,
    totalEarnings: 2.4,
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=600&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop',
    mediaType: 'image',
    fileType: 'image',
    royalty: 12,
    platformFee: 5,
  },
  {
    _id: 'mock_4',
    title: 'Abstract Art',
    creator: 'Designer Pro',
    category: 'art',
    price: 1.0,
    views: 3200,
    likes: { count: 95 },
    totalSales: 8,
    totalEarnings: 8.0,
    imageUrl: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600&h=600&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=300&h=300&fit=crop',
    mediaType: 'image',
    fileType: 'image',
    royalty: 20,
    platformFee: 5,
  },
  {
    _id: 'mock_5',
    title: 'Video Intro',
    creator: 'Video Editor',
    category: 'video',
    price: 0.8,
    views: 2500,
    likes: { count: 88 },
    totalSales: 6,
    totalEarnings: 4.8,
    imageUrl: 'https://media.giphy.com/media/3o7TKqeCpXH1u3v4hy/giphy.gif',
    thumbnail: 'https://media.giphy.com/media/3o7TKqeCpXH1u3v4hy/giphy.gif',
    mediaType: 'gif',
    fileType: 'image',
    royalty: 18,
    platformFee: 5,
  },
  {
    _id: 'mock_6',
    title: 'Jazz Symphony',
    creator: 'Musician',
    category: 'music',
    price: 0.65,
    views: 1450,
    likes: { count: 54 },
    totalSales: 3,
    totalEarnings: 1.95,
    imageUrl: 'https://media.giphy.com/media/3o7TKeUnG4MeVmUvxe/giphy.gif',
    thumbnail: 'https://media.giphy.com/media/3o7TKeUnG4MeVmUvxe/200.gif',
    mediaType: 'gif',
    fileType: 'image',
    royalty: 16,
    platformFee: 5,
  },
]

// License types
const LICENSE_TYPES = {
  personal: {
    name: 'Personal Use',
    description: 'Basic usage rights',
    price: 0.3,
    fee: 2,
  },
  commercial: {
    name: 'Commercial',
    description: 'Commercial usage rights',
    price: 0.7,
    fee: 5,
  },
  exclusive: {
    name: 'Exclusive',
    description: 'Exclusive ownership',
    price: 1.5,
    fee: 10,
  },
  subscription: {
    name: 'Subscription',
    description: 'Monthly subscription access',
    price: 0.15,
    fee: 3,
  },
}

export default function Checkout() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { account, signer, balance, refetchBalance, isConnected } = useWallet()
  const { success: showSuccess, error: showError } = useNotification()

  // State management
  const [purchaseType, setPurchaseType] = useState('purchase') // 'purchase' or 'license'
  const [selectedLicense, setSelectedLicense] = useState('commercial')
  const [isProcessing, setIsProcessing] = useState(false)
  const [transactionHash, setTransactionHash] = useState(null)
  const [refreshingBalance, setRefreshingBalance] = useState(false)
  const [balanceUpdating, setBalanceUpdating] = useState(true)

  // Find NFT
  const baseId = id?.split('_dup_')[0]
  const nft = mockNFTs.find((item) => item._id === baseId || item._id === id)

  useEffect(() => {
    if (!isConnected || !account) {
      showError('Please connect your wallet')
      setTimeout(() => navigate('/marketplace'), 2000)
    }
  }, [isConnected, account])

  // Auto-refresh balance every 5 seconds while on page
  useEffect(() => {
    const timer = setTimeout(() => {
      setBalanceUpdating(false)
    }, 2000)

    const interval = setInterval(async () => {
      try {
        await refetchBalance()
      } catch (err) {
        console.error('Auto-refresh failed:', err)
      }
    }, 5000)

    return () => {
      clearTimeout(timer)
      clearInterval(interval)
    }
  }, [])

  if (!nft) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-950">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-4">Content Not Found</h1>
          <button
            onClick={() => navigate('/marketplace')}
            className="text-purple-400 hover:text-pink-400 font-semibold transition"
          >
            ← Back to Marketplace
          </button>
        </div>
      </div>
    )
  }

  // Calculate amounts based on purchase type
  let totalAmount = 0
  let platformFeeAmount = 0
  let creatorAmount = 0

  if (purchaseType === 'purchase') {
    totalAmount = nft.price
    platformFeeAmount = (nft.price * nft.platformFee) / 100
    creatorAmount = nft.price - platformFeeAmount
  } else {
    const license = LICENSE_TYPES[selectedLicense]
    totalAmount = license.price
    platformFeeAmount = (license.price * license.fee) / 100
    creatorAmount = license.price - platformFeeAmount
  }

  // ============ HANDLERS ============

  /**
   * Handle Purchase - Just show message, no transaction
   */
  const handlePurchase = async () => {
    try {
      if (!account) {
        showError('Please connect wallet')
        return
      }

      setIsProcessing(true)
      console.log('📧 PURCHASE REQUEST SUBMITTED')
      console.log(`   Content: "${nft.title}"`)
      console.log(`   Creator: ${nft.creator}`)
      console.log(`   Price: ${totalAmount} ETH`)

      // Simulate network request
      await new Promise((r) => setTimeout(r, 1000))

      // Show success message
      showSuccess(`✅ Purchase request sent for "${nft.title}"! Creator will review your request.`)
      console.log('✅ Purchase message shown successfully')

      // Redirect after delay
      setTimeout(() => {
        navigate('/marketplace')
      }, 2500)
    } catch (err) {
      console.error('❌ Purchase error:', err)
      showError(err.message || 'Purchase request failed')
    } finally {
      setIsProcessing(false)
    }
  }

  /**
   * Handle License - Real blockchain transaction
   */
  const handleLicense = async () => {
    try {
      console.log('═══════════════════════════════════')
      console.log('🔐 LICENSE TRANSACTION STARTING')
      console.log(`   Account: ${account}`)
      console.log(`   Content: "${nft.title}"`)
      console.log(`   License: ${LICENSE_TYPES[selectedLicense].name}`)
      console.log(`   Amount: ${totalAmount} ETH`)
      console.log('═══════════════════════════════════')

      // VALIDATION CHECKS
      if (!signer) {
        throw new Error('Signer not available. Please reconnect MetaMask.')
      }

      if (!account) {
        throw new Error('No account connected')
      }

      if (balance === undefined || balance === null) {
        throw new Error('Could not fetch balance')
      }

      // Check sufficient balance
      if (balance < totalAmount) {
        const needed = (totalAmount - balance).toFixed(4)
        throw new Error(
          `Insufficient balance!\nYou have: ${balance.toFixed(4)} ETH\nYou need: ${totalAmount} ETH\nMissing: ${needed} ETH`
        )
      }

      setIsProcessing(true)

      // STEP 1: Request MetaMask signature
      console.log('\n📊 STEP 1: Requesting MetaMask signature...')
      showSuccess('👀 Check MetaMask popup to confirm transaction')

      // Convert to wei
      const amountWei = ethers.parseEther(totalAmount.toString())
      console.log(`   Amount (Wei): ${amountWei.toString()}`)

      // Create transaction
      const tx = {
        to: account, // Send to self for demo (in real app, to creator wallet)
        value: amountWei,
        gasLimit: 21000,
      }

      console.log('   Sending transaction...')

      // Send transaction - this triggers MetaMask popup
      const response = await signer.sendTransaction(tx)
      console.log(`✅ Transaction sent: ${response.hash}`)

      // STEP 2: Wait for confirmation
      console.log('\n📊 STEP 2: Waiting for blockchain confirmation...')
      showSuccess('⏳ Transaction processing... Please wait')

      const receipt = await response.wait()
      console.log(`✅ Transaction confirmed!`)
      console.log(`   Block: ${receipt.blockNumber}`)
      console.log(`   Gas used: ${receipt.gasUsed.toString()}`)

      setTransactionHash(receipt.hash)

      // STEP 3: Refresh balance from Ganache
      console.log('\n📊 STEP 3: Refreshing balance from Ganache...')
      const newBalance = await refetchBalance()
      console.log(`✅ New balance: ${newBalance.toFixed(6)} ETH`)
      console.log(`   Deducted: ${totalAmount} ETH`)

      // SUCCESS - Save purchase to localStorage
      console.log('\n✅ LICENSE TRANSACTION COMPLETE!')
      
      // Save purchase record
      const purchase = {
        id: receipt.hash,
        contentId: nft._id,
        title: nft.title,
        creator: nft.creator,
        category: nft.category,
        licenseType: LICENSE_TYPES[selectedLicense].name,
        amount: totalAmount,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        purchasedAt: new Date().toISOString(),
        imageUrl: nft.imageUrl,
        thumbnail: nft.thumbnail,
      }
      
      // Get existing purchases from localStorage
      const existingPurchases = JSON.parse(localStorage.getItem('purchasedLicenses') || '[]')
      existingPurchases.push(purchase)
      localStorage.setItem('purchasedLicenses', JSON.stringify(existingPurchases))
      
      console.log('💾 Purchase saved to localStorage')
      
      showSuccess(
        `🎉 License purchased! Transaction: ${receipt.hash.substring(0, 20)}...\n💰 New balance: ${newBalance.toFixed(4)} ETH`
      )

      // Redirect
      setTimeout(() => {
        navigate('/my-content')
      }, 3000)
    } catch (err) {
      console.error('❌ LICENSE ERROR:')
      console.error(`   ${err.message}`)

      // Handle specific errors
      if (err.code === 4001 || err.message?.includes('user rejected')) {
        showError('❌ Transaction rejected in MetaMask')
      } else if (err.message?.includes('Insufficient balance')) {
        showError(err.message)
      } else if (err.message?.includes('MetaMask')) {
        showError('❌ MetaMask error: ' + err.message)
      } else {
        showError(`❌ Error: ${err.message}`)
      }

      setIsProcessing(false)
    }
  }

  /**
   * Manually refresh balance from Ganache
   */
  const handleRefreshBalance = async () => {
    try {
      setRefreshingBalance(true)
      console.log('🔄 Manually refreshing balance from Ganache...')
      const newBalance = await refetchBalance()
      console.log(`✅ Balance: ${newBalance.toFixed(6)} ETH`)
      showSuccess(`✅ Balance updated: ${newBalance.toFixed(6)} ETH`)
    } catch (err) {
      console.error('Failed:', err)
      showError('Failed to refresh balance. Is Ganache running?')
    } finally {
      setRefreshingBalance(false)
    }
  }

  // ============ RENDER ============

  return (
    <div className="min-h-screen bg-dark-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/marketplace')}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition"
        >
          <ArrowLeft size={20} />
          Back to Marketplace
        </button>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Left: Content Preview */}
          <div className="md:col-span-1">
            <div className="rounded-xl overflow-hidden glass sticky top-4">
              <img
                src={nft.imageUrl}
                alt={nft.title}
                className="w-full h-64 object-cover"
              />
              <div className="p-4">
                <h3 className="font-bold text-lg mb-1">{nft.title}</h3>
                <p className="text-sm text-gray-400 mb-4">{nft.creator}</p>

                {/* Balance Display */}
                <div className="bg-dark-800 rounded-lg p-4 mb-4">
                  <p className="text-xs text-gray-400 mb-2">Wallet Balance</p>
                  {balanceUpdating ? (
                    <div className="flex items-center gap-2 text-cyan-400">
                      <Loader2 size={16} className="animate-spin" />
                      <span>Loading...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-2xl font-bold text-white">
                        {balance?.toFixed(6)} <span className="text-sm">ETH</span>
                      </p>
                      <button
                        onClick={handleRefreshBalance}
                        disabled={refreshingBalance}
                        className="p-2 hover:bg-white hover:bg-opacity-10 rounded transition disabled:opacity-50"
                        title="Refresh balance from Ganache"
                      >
                        {refreshingBalance ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          '🔄'
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Insufficient Balance Warning */}
                {balance && balance < totalAmount && (
                  <div className="bg-red-600 bg-opacity-20 border border-red-500 border-opacity-50 rounded-lg p-3 mb-4">
                    <p className="text-xs text-red-300 font-semibold">
                      ⚠️ Insufficient Balance
                    </p>
                    <p className="text-xs text-red-300 mt-1">
                      You need {(totalAmount - balance).toFixed(4)} ETH more
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Purchase/License Selection */}
          <div className="md:col-span-2">
            <div className="glass rounded-2xl p-8 space-y-6">
              <h1 className="text-3xl font-bold text-white">Checkout</h1>

              {/* Purchase Type Selection */}
              <div className="space-y-3">
                <h2 className="text-lg font-semibold mb-4">Choose Option</h2>

                {/* PURCHASE Option */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setPurchaseType('purchase')}
                  className={`w-full p-4 rounded-lg border-2 transition text-left ${
                    purchaseType === 'purchase'
                      ? 'border-cyan-500 bg-cyan-500 bg-opacity-10'
                      : 'border-white border-opacity-20 hover:border-white hover:border-opacity-30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold">📧 Purchase Request</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Send request to creator (no immediate transaction)
                      </p>
                    </div>
                    <span className="text-sm font-bold text-cyan-400">{nft.price} ETH</span>
                  </div>
                </motion.button>

                {/* LICENSE Option */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setPurchaseType('license')}
                  className={`w-full p-4 rounded-lg border-2 transition text-left ${
                    purchaseType === 'license'
                      ? 'border-purple-500 bg-purple-500 bg-opacity-10'
                      : 'border-white border-opacity-20 hover:border-white hover:border-opacity-30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold">⛓️ License (Blockchain)</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Instant transaction via MetaMask
                      </p>
                    </div>
                    <span className="text-sm font-bold text-purple-400">
                      {LICENSE_TYPES[selectedLicense].price} ETH
                    </span>
                  </div>
                </motion.button>
              </div>

              {/* License Type Selection (only show if License selected) */}
              {purchaseType === 'license' && (
                <div className="space-y-3 pt-4 border-t border-white border-opacity-10">
                  <h3 className="font-semibold">Select License Type</h3>
                  <div className="grid gap-3">
                    {Object.entries(LICENSE_TYPES).map(([key, license]) => (
                      <motion.button
                        key={key}
                        whileHover={{ scale: 1.01 }}
                        onClick={() => setSelectedLicense(key)}
                        className={`p-3 rounded-lg border text-left transition ${
                          selectedLicense === key
                            ? 'border-purple-500 bg-purple-500 bg-opacity-10'
                            : 'border-white border-opacity-10 hover:border-white hover:border-opacity-20'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold">{license.name}</p>
                            <p className="text-xs text-gray-400 mt-1">{license.description}</p>
                          </div>
                          <span className="font-bold text-purple-400">{license.price} ETH</span>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Breakdown */}
              <div className="bg-dark-800 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Subtotal:</span>
                  <span>{totalAmount} ETH</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Platform Fee ({nft.platformFee}%):</span>
                  <span>{platformFeeAmount.toFixed(4)} ETH</span>
                </div>
                <div className="border-t border-white border-opacity-10 pt-2 flex justify-between font-bold">
                  <span>Total Amount:</span>
                  <span className="text-cyan-400">{totalAmount.toFixed(4)} ETH</span>
                </div>
                <div className="border-t border-white border-opacity-10 pt-2 flex justify-between text-sm">
                  <span className="text-gray-400">Creator Earnings:</span>
                  <span className="text-green-400">{creatorAmount.toFixed(4)} ETH</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4">
                {purchaseType === 'purchase' ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handlePurchase}
                    disabled={isProcessing || !isConnected}
                    className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-bold flex items-center justify-center gap-2 hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        Sending Request...
                      </>
                    ) : (
                      <>
                        <Send size={20} />
                        Send Purchase Request
                      </>
                    )}
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleLicense}
                    disabled={isProcessing || !isConnected || (balance && balance < totalAmount)}
                    className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg font-bold flex items-center justify-center gap-2 hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    title={
                      !isConnected
                        ? 'Please connect wallet'
                        : balance && balance < totalAmount
                        ? 'Insufficient balance'
                        : 'Click to proceed (MetaMask will open)'
                    }
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Wallet size={20} />
                        Complete License Purchase
                      </>
                    )}
                  </motion.button>
                )}

                <button
                  onClick={() => navigate('/marketplace')}
                  disabled={isProcessing}
                  className="w-full py-2 border border-white border-opacity-20 rounded-lg font-semibold hover:bg-white hover:bg-opacity-5 transition disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>

              {/* Transaction Hash Display */}
              {transactionHash && (
                <div className="bg-green-600 bg-opacity-20 border border-green-500 border-opacity-50 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="text-green-400 flex-shrink-0 mt-1" size={20} />
                    <div>
                      <p className="font-bold text-green-400">Transaction Successful!</p>
                      <p className="text-xs text-green-300 mt-2 break-all font-mono">
                        Hash: {transactionHash}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
