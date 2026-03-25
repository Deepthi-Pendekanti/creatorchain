import { useParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Heart, Share2, UserCheck, Grid } from 'lucide-react'
import ContentCard from '../components/common/ContentCard'
import MediaViewer from '../components/common/MediaViewer'
import { userService, contentService } from '../services/index'
import { useNotification } from '../context/NotificationContext'
import { formatAddress } from '../utils/helpers'

export default function Profile() {
  const { address } = useParams()
  const { error: showError } = useNotification()
  
  const [selectedContent, setSelectedContent] = useState(null)
  const [user, setUser] = useState(null)
  const [portfolio, setPortfolio] = useState([])
  const [loading, setLoading] = useState(true)
  const [isFollowing, setIsFollowing] = useState(false)

  useEffect(() => {
    if (address) {
      fetchProfileData()
    }
  }, [address])

  const fetchProfileData = async () => {
    try {
      setLoading(true)
      
      // Fetch user profile
      const userResponse = await userService.getProfile(address)
      if (userResponse.data) {
        setUser(userResponse.data)
        setIsFollowing(userResponse.data.isFollowedByMe || false)
      }

      // Fetch user's content
      const contentResponse = await contentService.getAllContent({ creator: address, limit: 6 })
      if (contentResponse.data) {
        setPortfolio(Array.isArray(contentResponse.data) ? contentResponse.data : [])
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err)
      showError('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleFollowToggle = async () => {
    if (!user) return
    
    try {
      if (isFollowing) {
        await userService.unfollowUser(address)
      } else {
        await userService.followUser(address)
      }
      setIsFollowing(!isFollowing)
    } catch (err) {
      console.error('Failed to toggle follow:', err)
      showError('Failed to update follow status')
    }
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-spin opacity-30" />
          <div className="absolute inset-2 bg-dark-secondary rounded-full" />
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <Grid className="w-16 h-16 text-gray-500 mx-auto mb-4" />
        <p className="text-gray-400 text-lg">User not found</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-xl overflow-hidden"
      >
        <div className="h-32 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />

        <div className="px-8 pb-8 -mt-16 relative z-10">
          {/* Avatar */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
            className="w-32 h-32 rounded-full border-4 border-dark-900 overflow-hidden mb-6"
          >
            <img
              src={user.avatar || 'https://via.placeholder.com/128'}
              alt={user.username}
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Info */}
          <div className="mt-4">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold">{user.username || 'Anonymous'}</h1>
              {user.isVerified && <UserCheck size={24} className="text-primary-400" />}
            </div>
            <p className="text-gray-400 mb-4">{formatAddress(user.address)}</p>
            <p className="text-gray-300 mb-6">{user.bio || 'No bio yet'}</p>

            {/* Actions */}
            <div className="flex items-center gap-4 mb-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleFollowToggle}
                className={`px-6 py-2 rounded-lg font-bold transition-all ${
                  isFollowing
                    ? 'bg-gray-600 hover:bg-gray-700'
                    : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:shadow-lg'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </motion.button>
              <button className="px-6 py-2 border border-primary-500 rounded-lg font-bold hover:bg-primary-500 hover:bg-opacity-10">
                <Share2 size={20} />
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 py-4 border-t border-white border-opacity-10">
              {[
                { label: 'Uploads', value: user.contentCount || 0 },
                { label: 'Followers', value: (user.followers?.length || 0).toLocaleString() },
                { label: 'Following', value: (user.following?.length || 0).toLocaleString() },
                { label: 'Earnings', value: `$${(user.totalEarnings || 0).toFixed(2)}` },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <p className="font-bold text-lg">{stat.value}</p>
                  <p className="text-sm text-gray-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Content Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-2xl font-bold mb-6">Portfolio</h2>
        {portfolio.length > 0 ? (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {portfolio.map((item, i) => (
              <motion.div
                key={item._id || i}
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
              >
                <ContentCard content={item} onView={setSelectedContent} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-12">
            <Grid className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400">No content yet</p>
          </div>
        )}
      </motion.div>

      {/* Media Viewer */}
      {selectedContent && (
        <MediaViewer content={selectedContent} onClose={() => setSelectedContent(null)} />
      )}
    </div>
  )
}
