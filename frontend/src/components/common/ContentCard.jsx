import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, Share2, Eye, TrendingUp, Zap } from 'lucide-react'

export default function ContentCard({
  content,
  image,
  title,
  creator,
  creatorAddr,
  description,
  likes = 0,
  views = 0,
  purchases = 0,
  price,
  totalSales = 0,
  totalEarnings = 0,
  onLike,
  onShare,
  onView,
  onClick,
}) {
  const navigate = useNavigate()
  // Handle both content object and individual props
  const data = {
    image: content?.image || content?.thumbnail || image,
    title: content?.title || title,
    creator: content?.creator || creator,
    description: content?.description || description,
    likes: content?.likes?.length || likes,
    views: content?.views || views,
    purchases: content?.totalSales || purchases,
    price: content?.price || price,
    totalSales: content?.totalSales || totalSales,
    totalEarnings: content?.totalEarnings || totalEarnings,
  }

  // Calculate engagement rate
  const engagementRate = data.views > 0 ? Math.round(((data.likes + data.purchases) / data.views) * 100) : 0
  
  return (
    <motion.div
      whileHover={{ y: -4 }}
      onClick={() => {
        if (onClick) {
          onClick()
        } else if (content?._id) {
          navigate(`/content/${content._id}`)
        }
      }}
      className="group glass rounded-2xl overflow-hidden cursor-pointer"
    >
      {/* Image Container */}
      <div className="relative w-full aspect-video overflow-hidden bg-dark-800">
        <img
          src={data.image}
          alt={data.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        {/* Price Badge */}
        {data.price && (
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black bg-opacity-50 backdrop-blur-sm">
            <p className="text-sm font-bold">{data.price} ETH</p>
          </div>
        )}
        
        {/* Sales Badge */}
        {data.totalSales > 0 && (
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-green-500 bg-opacity-80 backdrop-blur-sm flex items-center gap-1">
            <Zap size={12} />
            <p className="text-sm font-bold">{data.totalSales} sales</p>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title */}
        <h3 className="font-bold text-lg mb-1 group-hover:text-primary-400 transition-colors line-clamp-2">
          {data.title}
        </h3>

        {/* Creator */}
        <p className="text-sm text-gray-400 mb-3">{data.creator}</p>

        {/* Description */}
        {data.description && (
          <p className="text-sm text-gray-400 line-clamp-2 mb-4">{data.description}</p>
        )}

        {/* Engagement & Earnings Stats */}
        <div className="grid grid-cols-2 gap-2 mb-4 pb-4 border-b border-white border-opacity-10">
          {/* Engagement Rate */}
          <div className="flex flex-col items-start">
            <span className="text-xs text-gray-500 mb-1 flex items-center gap-1">
              <TrendingUp size={12} />
              Engagement
            </span>
            <span className="text-sm font-bold text-emerald-400">{engagementRate}%</span>
          </div>
          
          {/* Creator Earnings */}
          {data.totalEarnings > 0 && (
            <div className="flex flex-col items-start">
              <span className="text-xs text-gray-500 mb-1">Creator Earnings</span>
              <span className="text-sm font-bold text-blue-400">{data.totalEarnings.toFixed(2)} ETH</span>
            </div>
          )}
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-3 text-xs text-gray-500 mb-4 py-2 border-b border-white border-opacity-10">
          <div className="flex items-center gap-1">
            <Eye size={14} />
            <span>{data.views.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <Heart size={14} />
            <span>{data.likes.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageCircle size={14} />
            <span>{data.purchases}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation()
              navigate(`/checkout/${content._id || content.id}`)
            }}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 transition-all text-white"
          >
            <Zap size={16} />
            <span>Buy Now</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onView?.(content)
            }}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-primary-600 hover:bg-primary-700 transition-colors text-white"
          >
            <Eye size={16} />
            <span>View</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onLike?.()
            }}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium hover:bg-white hover:bg-opacity-10 transition-colors"
          >
            <Heart size={16} />
            <span>Like</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onShare?.()
            }}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium hover:bg-white hover:bg-opacity-10 transition-colors"
          >
            <Share2 size={16} />
            <span>Share</span>
          </button>
        </div>
      </div>
    </motion.div>
  )
}
