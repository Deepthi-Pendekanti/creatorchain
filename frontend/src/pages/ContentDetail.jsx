import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Heart, Share2, ShoppingCart, Check } from 'lucide-react'
import { useNotification } from '../context/NotificationContext'

// Mock NFTs data - same as Marketplace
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
    royalty: 10,
    license: 'Commercial',
    platformFee: 5,
    verified: true,
    minted: true,
    owner: '0x5e6f...7g8h',
    sha256: 'a2c34e5f6g7...',
    created: '2026-03-20',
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
    license: 'Subscription',
    platformFee: 5,
    verified: true,
    minted: true,
    owner: '0x1a2b...3c4d',
    sha256: 'b2c34e5f6g7...',
    created: '2026-03-08',
  },
  {
    _id: 'mock_3',
    title: 'Nature Photography',
    creator: 'Photo Master',
    category: 'photography',
    price: 0.6,
    views: 950,
    likes: { count: 32 },
    totalSales: 2,
    totalEarnings: 1.2,
    imageUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&h=600&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300&h=300&fit=crop',
    mediaType: 'image',
    fileType: 'image',
    royalty: 12,
    license: 'Personal Use',
    platformFee: 5,
    verified: true,
    minted: true,
    owner: '0x9x8y...7z6a',
    sha256: 'c2c34e5f6g7...',
    created: '2026-02-15',
  },
  {
    _id: 'mock_4',
    title: 'Abstract Video',
    creator: 'Video Creator',
    category: 'video',
    price: 1.0,
    views: 3200,
    likes: { count: 120 },
    totalSales: 8,
    totalEarnings: 8.0,
    imageUrl: 'https://media.giphy.com/media/3o85xIO33l7RlmLR20/giphy.gif',
    thumbnail: 'https://media.giphy.com/media/3o85xIO33l7RlmLR20/200.gif',
    videoUrl: 'https://media.giphy.com/media/3o85xIO33l7RlmLR20/giphy.mp4',
    mediaType: 'gif',
    fileType: 'image',
    royalty: 20,
    license: 'Exclusive',
    platformFee: 5,
    verified: true,
    minted: true,
    owner: '0x4d5e...6f7g',
    sha256: 'd2c34e5f6g7...',
    created: '2025-12-10',
  },
  {
    _id: 'mock_5',
    title: 'Modern Art',
    creator: 'Art Collective',
    category: 'art',
    price: 0.8,
    views: 1800,
    likes: { count: 65 },
    totalSales: 4,
    totalEarnings: 3.2,
    imageUrl: 'https://media.giphy.com/media/26uf1EUQzrVUhWGg0/giphy.gif',
    thumbnail: 'https://media.giphy.com/media/26uf1EUQzrVUhWGg0/200.gif',
    mediaType: 'gif',
    fileType: 'image',
    royalty: 18,
    license: 'Commercial',
    platformFee: 5,
    verified: true,
    minted: true,
    owner: '0x2h3i...4j5k',
    sha256: 'e2c34e5f6g7...',
    created: '2026-01-25',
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
    license: 'Subscription',
    platformFee: 5,
    verified: true,
    minted: true,
    owner: '0x6l7m...8n9o',
    sha256: 'f2c34e5f6g7...',
    created: '2026-02-28',
  },
]

export default function ContentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { success: showSuccess, error: showError } = useNotification()
  const [liked, setLiked] = useState(false)

  // Find NFT by ID (handle duplicates)
  const baseId = id?.split('_dup_')[0]
  const nft = mockNFTs.find((item) => item._id === baseId || item._id === id)

  if (!nft) {
    return (
      <div className="min-h-screen flex items-center justify-center">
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

  const handlePurchase = () => {
    navigate(`/checkout/${nft._id}`)
  }

  const handleLike = () => {
    setLiked(!liked)
    showSuccess(liked ? 'Removed from favorites' : 'Added to favorites!')
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    showSuccess('Link copied to clipboard!')
  }

  const handleLicense = () => {
    navigate(`/checkout/${nft._id}`)
  }

  return (
    <div className="min-h-screen py-8">
      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate('/marketplace')}
        className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition mb-8"
      >
        <ArrowLeft size={20} />
        <span>Back to Marketplace</span>
      </motion.button>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* Left Side - Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-cyan-500/30 to-purple-500/30 p-8 min-h-96 flex items-center justify-center">
            <img
              src={nft.imageUrl}
              alt={nft.title}
              className="w-full h-full object-cover rounded-xl"
            />
          </div>
        </motion.div>

        {/* Right Side - Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-8"
        >
          {/* Category & Badge */}
          <div className="flex items-center gap-3">
            <span className="text-cyan-400 text-sm font-semibold capitalize">
              {nft.category}
            </span>
            {nft.verified && (
              <span className="flex items-center gap-1 text-emerald-400 text-sm">
                <Check size={16} />
                Verified
              </span>
            )}
            {nft.minted && (
              <span className="text-purple-400 text-sm font-semibold">⬡ NFT Minted</span>
            )}
          </div>

          {/* Title & Creator */}
          <div>
            <h1 className="text-4xl font-bold text-white mb-3">{nft.title}</h1>
            <p className="text-gray-400">by {nft.creator}</p>
          </div>

          {/* Stats */}
          <div className="flex gap-8">
            <div>
              <p className="text-gray-500 text-sm mb-1">Likes</p>
              <p className="text-white text-xl font-bold">♥ {nft.likes.count}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">Views</p>
              <p className="text-white text-xl font-bold">👁 {nft.views.toLocaleString()}</p>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-white border-opacity-10" />

          {/* Price & Details */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Price</span>
              <span className="text-cyan-400 font-bold text-2xl">{nft.price} ETH</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-400">Royalty</span>
              <span className="text-white font-semibold">{nft.royalty}%</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-400">License</span>
              <span className="text-white font-semibold">{nft.license}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-400">Platform Fee</span>
              <span className="text-white font-semibold">{nft.platformFee}%</span>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-white border-opacity-10" />

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handlePurchase}
              className="w-full py-3 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all flex items-center justify-center gap-2"
            >
              <ShoppingCart size={20} />
              Purchase
            </button>

            <button
              onClick={handleLicense}
              className="w-full py-3 border border-gray-600 text-gray-300 font-semibold rounded-lg hover:border-gray-400 hover:text-white transition"
            >
              License
            </button>

            <div className="flex gap-3">
              <button
                onClick={handleLike}
                className={`flex-1 py-3 rounded-lg font-semibold transition ${
                  liked
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'bg-white/5 text-gray-400 border border-white/10 hover:text-white'
                }`}
              >
                <Heart size={20} className="mx-auto" />
              </button>

              <button
                onClick={handleShare}
                className="flex-1 py-3 rounded-lg font-semibold bg-white/5 text-gray-400 border border-white/10 hover:text-white transition"
              >
                <Share2 size={20} className="mx-auto" />
              </button>
            </div>
          </div>

          {/* On-Chain Data */}
          <div className="space-y-3 pt-4">
            <h3 className="text-gray-300 font-semibold uppercase tracking-wider text-sm">
              On-Chain Data
            </h3>

            <div className="bg-dark-800/50 p-4 rounded-lg space-y-3">
              <div>
                <p className="text-gray-500 text-sm mb-1">SHA-256</p>
                <p className="text-gray-300 text-sm font-mono">{nft.sha256}</p>
              </div>

              <div>
                <p className="text-gray-500 text-sm mb-1">Owner</p>
                <p className="text-gray-300 text-sm font-mono">{nft.owner}</p>
              </div>

              <div>
                <p className="text-gray-500 text-sm mb-1">Created</p>
                <p className="text-gray-300 text-sm">{nft.created}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
