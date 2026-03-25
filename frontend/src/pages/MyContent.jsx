import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Edit2, Trash2, Eye, Grid, ShoppingBag, Zap } from 'lucide-react'
import ContentCard from '../components/common/ContentCard'
import MediaViewer from '../components/common/MediaViewer'
import { contentService } from '../services/index'
import { useNotification } from '../context/NotificationContext'

export default function MyContent() {
  const { error: showError, success: showSuccess } = useNotification()
  const [selectedContent, setSelectedContent] = useState(null)
  const [content, setContent] = useState([])
  const [purchases, setPurchases] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('table')
  const [activeTab, setActiveTab] = useState('uploaded') // 'uploaded' or 'purchased'

  useEffect(() => {
    fetchMyContent()
    fetchPurchases()
  }, [])

  const fetchMyContent = async () => {
    try {
      setLoading(true)
      const response = await contentService.getMyContent()
      const data = Array.isArray(response.data) ? response.data : response.data?.content || []
      setContent(data)
    } catch (err) {
      console.error('Failed to fetch content:', err)
      showError('Failed to load your content')
      setContent([])
    } finally {
      setLoading(false)
    }
  }

  const fetchPurchases = async () => {
    try {
      // Get purchases from localStorage
      const savedPurchases = JSON.parse(localStorage.getItem('purchasedLicenses') || '[]')
      setPurchases(savedPurchases)
      console.log('📦 Loaded purchases from localStorage:', savedPurchases)
    } catch (err) {
      console.error('Failed to fetch purchases:', err)
      setPurchases([])
    }
  }

  const handleDelete = async (contentId) => {
    if (!window.confirm('Are you sure you want to delete this content?')) return
    
    try {
      await contentService.deleteContent(contentId)
      setContent(content.filter(item => item._id !== contentId))
      showSuccess('Content deleted successfully')
    } catch (err) {
      console.error('Failed to delete content:', err)
      showError('Failed to delete content')
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-4xl font-bold gradient-text mb-2">My Content</h1>
          <p className="text-gray-400">
            {activeTab === 'uploaded' 
              ? `Manage your uploaded content and NFTs (${content.length} total)`
              : `Your purchased licenses (${purchases.length} total)`
            }
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('table')}
            className={`px-4 py-2 rounded-lg transition-all ${
              viewMode === 'table'
                ? 'bg-purple-500/20 border border-purple-400/30'
                : 'hover:bg-white/10 border border-white/10'
            }`}
          >
            Table
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
              viewMode === 'grid'
                ? 'bg-purple-500/20 border border-purple-400/30'
                : 'hover:bg-white/10 border border-white/10'
            }`}
          >
            <Grid size={16} /> Grid
          </button>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex gap-4 border-b border-white border-opacity-10 pb-4"
      >
        <button
          onClick={() => {
            setActiveTab('uploaded')
            setLoading(false)
          }}
          className={`flex items-center gap-2 px-4 py-2 font-semibold transition-all ${
            activeTab === 'uploaded'
              ? 'text-purple-400 border-b-2 border-purple-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <Eye size={18} />
          Uploaded ({content.length})
        </button>
        <button
          onClick={() => {
            setActiveTab('purchased')
            setLoading(false)
          }}
          className={`flex items-center gap-2 px-4 py-2 font-semibold transition-all ${
            activeTab === 'purchased'
              ? 'text-purple-400 border-b-2 border-purple-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <ShoppingBag size={18} />
          Purchased ({purchases.length})
        </button>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-spin opacity-30" />
            <div className="absolute inset-2 bg-dark-secondary rounded-full" />
          </div>
        </div>
      ) : activeTab === 'uploaded' ? (
        // UPLOADED CONTENT TAB
        content.length > 0 ? (
          <>
            {/* Table View */}
            {viewMode === 'table' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="glass rounded-xl overflow-hidden"
              >
                <table className="w-full">
                  <thead className="border-b border-white border-opacity-10">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold">Title</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Views</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Category</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Date</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.map((item, i) => (
                      <motion.tr
                        key={item._id || i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.05 * i }}
                        className="border-b border-white border-opacity-5 hover:bg-white hover:bg-opacity-5 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className="font-medium">{item.title || 'Untitled'}</span>
                        </td>
                        <td className="px-6 py-4 text-gray-400">{item.views || 0}</td>
                        <td className="px-6 py-4 text-gray-400 capitalize">{item.category || 'General'}</td>
                        <td className="px-6 py-4 text-gray-400 text-sm">
                          {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              title="View"
                              onClick={() => setSelectedContent(item)}
                              className="p-2 hover:bg-white hover:bg-opacity-10 rounded transition-colors"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              title="Edit"
                              className="p-2 hover:bg-white hover:bg-opacity-10 rounded transition-colors"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              title="Delete"
                              onClick={() => handleDelete(item._id)}
                              className="p-2 hover:bg-red-500 hover:bg-opacity-20 rounded transition-colors"
                            >
                              <Trash2 size={16} className="text-red-400" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}

            {/* Grid View */}
            {viewMode === 'grid' && (
              <motion.div
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
                initial="hidden"
                animate="show"
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {content.map((item, i) => (
                  <motion.div
                    key={item._id || i}
                    variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
                  >
                    <ContentCard content={item} onView={setSelectedContent} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <Grid className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 text-lg mb-4">You haven't uploaded any content yet</p>
            <button
              onClick={() => window.location.href = '/upload'}
              className="text-purple-400 hover:text-pink-400 font-semibold transition"
            >
              Upload Your First Content →
            </button>
          </div>
        )
      ) : (
        // PURCHASED LICENSES TAB
        purchases.length > 0 ? (
          <>
            {/* Table View */}
            {viewMode === 'table' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="glass rounded-xl overflow-hidden"
              >
                <table className="w-full">
                  <thead className="border-b border-white border-opacity-10">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold">Title</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Creator</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">License Type</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Amount</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Date</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Transaction</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchases.map((item, i) => (
                      <motion.tr
                        key={item.id || i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.05 * i }}
                        className="border-b border-white border-opacity-5 hover:bg-white hover:bg-opacity-5 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className="font-medium">{item.title || 'Untitled'}</span>
                        </td>
                        <td className="px-6 py-4 text-gray-400">{item.creator || 'Unknown'}</td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-purple-500/20 border border-purple-400/30 rounded-full text-sm">
                            {item.licenseType}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-purple-400 font-semibold">{item.amount} ETH</td>
                        <td className="px-6 py-4 text-gray-400 text-sm">
                          {item.purchasedAt ? new Date(item.purchasedAt).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4">
                          <a
                            href={`#tx-${item.transactionHash}`}
                            title={item.transactionHash}
                            className="text-purple-400 hover:text-pink-400 text-sm font-mono truncate max-w-[100px] inline-block"
                            onClick={(e) => {
                              e.preventDefault()
                              navigator.clipboard.writeText(item.transactionHash)
                              showSuccess('Transaction hash copied!')
                            }}
                          >
                            {item.transactionHash.substring(0, 8)}...
                          </a>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}

            {/* Grid View */}
            {viewMode === 'grid' && (
              <motion.div
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
                initial="hidden"
                animate="show"
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {purchases.map((item, i) => (
                  <motion.div
                    key={item.id || i}
                    variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
                    className="glass rounded-xl overflow-hidden hover:border-purple-400/50 border border-white/10 transition-all"
                  >
                    <div className="relative h-48 bg-gradient-to-br from-purple-500/20 to-pink-500/20 overflow-hidden">
                      {item.thumbnail && (
                        <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
                      )}
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-all" />
                      <div className="absolute top-4 right-4">
                        <span className="px-3 py-1 bg-purple-500/80 rounded-full text-xs font-bold flex items-center gap-1">
                          <Zap size={12} /> {item.licenseType}
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold mb-1">{item.title}</h3>
                      <p className="text-sm text-gray-400 mb-3">by {item.creator}</p>
                      <div className="flex items-center justify-between pt-3 border-t border-white/10">
                        <span className="text-purple-400 font-semibold">{item.amount} ETH</span>
                        <span className="text-xs text-gray-500">{new Date(item.purchasedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <ShoppingBag className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 text-lg mb-4">You haven't purchased any licenses yet</p>
            <button
              onClick={() => window.location.href = '/marketplace'}
              className="text-purple-400 hover:text-pink-400 font-semibold transition"
            >
              Browse Marketplace →
            </button>
          </div>
        )
      )}

      {/* Media Viewer */}
      {selectedContent && (
        <MediaViewer content={selectedContent} onClose={() => setSelectedContent(null)} />
      )}
    </div>
  )
}
