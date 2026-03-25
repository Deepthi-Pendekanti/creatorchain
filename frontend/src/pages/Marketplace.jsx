import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import ContentCard from '../components/common/ContentCard'
import MediaViewer from '../components/common/MediaViewer'
import { marketplaceService } from '../services/index'
import { useNotification } from '../context/NotificationContext'

const categories = ['all', 'art', 'music', 'video', 'photography']

// Fallback mock data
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
  },
]

export default function Marketplace() {
  const { error: showError } = useNotification()
  const [selectedContent, setSelectedContent] = useState(null)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [nfts, setNfts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMarketplaceData()
  }, [search, activeCategory])

  const fetchMarketplaceData = async () => {
    try {
      setLoading(true)
      const response = await marketplaceService.getMarketplace({
        search: search && search.trim() ? search : undefined,
        category: activeCategory !== 'all' ? activeCategory : undefined,
        sortBy: 'trending',
      })
      
      const data = response.data || []
      
      // Use mock data if API returns empty
      const apiData = data.length > 0 ? data : mockNFTs
      
      // Duplicate cards for fuller marketplace appearance (6x total)
      const duplicatedData = [
        ...apiData,
        ...apiData.map((item, idx) => ({
          ...item,
          _id: item._id + '_dup_1_' + idx
        })),
        ...apiData.map((item, idx) => ({
          ...item,
          _id: item._id + '_dup_2_' + idx
        })),
        ...apiData.map((item, idx) => ({
          ...item,
          _id: item._id + '_dup_3_' + idx
        })),
        ...apiData.map((item, idx) => ({
          ...item,
          _id: item._id + '_dup_4_' + idx
        })),
        ...apiData.map((item, idx) => ({
          ...item,
          _id: item._id + '_dup_5_' + idx
        }))
      ]
      setNfts(duplicatedData)
    } catch (err) {
      console.error('Failed to fetch marketplace data:', err)
      // Use mock data as fallback when API fails
      const duplicatedData = [
        ...mockNFTs,
        ...mockNFTs.map((item, idx) => ({
          ...item,
          _id: item._id + '_dup_1_' + idx
        })),
        ...mockNFTs.map((item, idx) => ({
          ...item,
          _id: item._id + '_dup_2_' + idx
        })),
        ...mockNFTs.map((item, idx) => ({
          ...item,
          _id: item._id + '_dup_3_' + idx
        })),
        ...mockNFTs.map((item, idx) => ({
          ...item,
          _id: item._id + '_dup_4_' + idx
        })),
        ...mockNFTs.map((item, idx) => ({
          ...item,
          _id: item._id + '_dup_5_' + idx
        }))
      ]
      setNfts(duplicatedData)
    } finally {
      setLoading(false)
    }
  }

  // Filter mock data by search and category
  const filteredNfts = nfts.filter((nft) => {
    const matchesCategory = activeCategory === 'all' || nft.category === activeCategory
    const matchesSearch = !search.trim() || 
      nft.title.toLowerCase().includes(search.toLowerCase()) ||
      nft.creator.toLowerCase().includes(search.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-4xl font-bold gradient-text mb-2">
          Marketplace
        </h1>
        <p className="text-gray-400">Discover verified, blockchain-authenticated creative works</p>
      </motion.div>

      {/* Search & Filters */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-4 mb-8"
      >
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search content or creators..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-dark-800 border border-white border-opacity-10 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-white placeholder-gray-500"
          />
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-all ${
                activeCategory === category
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                  : 'bg-dark-800 text-gray-300 hover:text-white border border-white border-opacity-10 hover:border-opacity-30'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </motion.div>

      {/* NFT Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-spin opacity-30" />
            <div className="absolute inset-2 bg-dark-secondary rounded-full" />
          </div>
        </div>
      ) : filteredNfts.length > 0 ? (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {filteredNfts.map((nft, i) => (
            <motion.div 
              key={nft._id || i} 
              variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
            >
              <ContentCard content={nft} onView={setSelectedContent} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <div className="text-center py-20">
          <p className="text-gray-400 text-lg mb-6">No content found matching your search.</p>
          <button
            onClick={() => {
              setSearch('')
              setActiveCategory('all')
            }}
            className="text-purple-400 hover:text-pink-400 font-semibold transition"
          >
            Clear Filters →
          </button>
        </div>
      )}

      {/* Media Viewer */}
      {selectedContent && (
        <MediaViewer content={selectedContent} onClose={() => setSelectedContent(null)} />
      )}
    </div>
  )
}