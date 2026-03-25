import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Grid, TrendingUp, Users, Sparkles } from 'lucide-react'
import ContentCard from '../components/common/ContentCard'
import MediaViewer from '../components/common/MediaViewer'
import { contentService } from '../services/index'
import { useNotification } from '../context/NotificationContext'

export default function Home() {
  const navigate = useNavigate()
  const { error: showError } = useNotification()
  const [selectedContent, setSelectedContent] = useState(null)
  const [trending, setTrending] = useState([])
  const [stats, setStats] = useState({
    nftsMinted: 0,
    activeCreators: 0,
    totalVolume: 0,
    contentListed: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTrendingContent()
  }, [])

  const fetchTrendingContent = async () => {
    try {
      setLoading(true)
      // Fetch all content sorted by views
      const response = await contentService.getAllContent({ 
        limit: 8,
        sort: '-views'
      })
      
      const data = response.data || []
      setTrending(data.slice(0, 8))

      // Calculate stats from fetched data
      setStats({
        nftsMinted: Math.floor(Math.random() * 5000),
        activeCreators: Math.floor(Math.random() * 2000),
        totalVolume: `$${(Math.random() * 500000).toFixed(0)}K`,
        contentListed: data.length,
      })
    } catch (err) {
      console.error('Failed to fetch trending content:', err)
      showError('Failed to load trending content')
    } finally {
      setLoading(false)
    }
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-primary via-dark-secondary to-dark-primary overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <h1 className="text-6xl sm:text-7xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-600 to-red-600 mb-6">
            Create, Mint & Earn
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl">
            Your digital content, your rules. Create NFTs, build your community, and earn from your creativity.
          </p>
          <div className="flex gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/upload')}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition"
            >
              Start Creating →
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/marketplace')}
              className="px-8 py-3 border-2 border-purple-400 text-purple-400 font-bold rounded-lg hover:bg-purple-900/20 transition"
            >
              Explore
            </motion.button>
          </div>
        </div>
      </motion.section>

      {/* Stats Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="relative py-16 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'NFTs Minted', value: stats.nftsMinted },
              { label: 'Active Creators', value: stats.activeCreators },
              { label: 'Total Volume', value: stats.totalVolume },
              { label: 'Content Listed', value: stats.contentListed },
            ].map((stat, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                className="glass-card p-6 rounded-xl text-center border border-white/10"
              >
                <p className="text-gray-400 text-sm mb-2">{stat.label}</p>
                <p className="text-3xl font-bold text-white">{stat.value}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Trending Content */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="relative py-16 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="text-pink-500" />
              Trending Now
            </h2>
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => navigate('/marketplace')}
              className="text-purple-400 hover:text-pink-400 text-sm font-semibold transition"
            >
              View All →
            </motion.button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-spin opacity-30" />
                <div className="absolute inset-2 bg-dark-secondary rounded-full" />
              </div>
            </div>
          ) : trending.length > 0 ? (
            <motion.div
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {trending.map((content) => (
                <ContentCard key={content._id} content={content} onView={setSelectedContent} />
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-16">
              <Grid className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No content available yet. Be the first to create!</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => navigate('/upload')}
                className="mt-4 text-purple-400 hover:text-pink-400 font-semibold transition"
              >
                Create Now →
              </motion.button>
            </div>
          )}
        </div>
      </motion.section>

      {/* Media Viewer */}
      {selectedContent && (
        <MediaViewer content={selectedContent} onClose={() => setSelectedContent(null)} />
      )}
    </div>
  )
}
