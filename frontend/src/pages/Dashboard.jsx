import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, DollarSign, Eye, Heart, ShoppingCart, Upload } from 'lucide-react'
import StatCard from '../components/common/StatCard'
import BalanceDiagnostics from '../components/BalanceDiagnostics'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { dashboardService, contentService } from '../services/index'
import { useNotification } from '../context/NotificationContext'

export default function Dashboard() {
  const { error: showError } = useNotification()
  const [period, setPeriod] = useState('month')
  const [stats, setStats] = useState({
    totalEarnings: '$0',
    totalViews: '0',
    totalSales: '0',
    totalUploads: '0',
  })
  const [uploads, setUploads] = useState([])
  const [earningsData, setEarningsData] = useState([])
  const [categoryData, setCategoryData] = useState([])
  const [activity, setActivity] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [period])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch stats
      const statsResponse = await dashboardService.getStats()
      if (statsResponse.data) {
        setStats({
          totalEarnings: `$${(statsResponse.data.totalEarnings || 0).toFixed(2)}`,
          totalViews: (statsResponse.data.totalViews || 0).toString(),
          totalSales: statsResponse.data.totalSales || 0,
          totalUploads: statsResponse.data.totalUploads || 0,
        })
      }

      // Fetch user's uploads
      const uploadsResponse = await contentService.getMyContent({ limit: 6 })
      const uploadsList = Array.isArray(uploadsResponse.data) ? uploadsResponse.data : uploadsResponse.data?.content || []
      setUploads(uploadsList)

      // Update totalUploads based on fetched content
      setStats(prevStats => ({
        ...prevStats,
        totalUploads: uploadsList.length,
      }))

      // Fetch earnings trend
      const earningsResponse = await dashboardService.getEarningsTrend({ period })
      if (earningsResponse.data) {
        setEarningsData(Array.isArray(earningsResponse.data) ? earningsResponse.data : [])
      }

      // Fetch activity
      const activityResponse = await dashboardService.getActivity({ limit: 4 })
      if (activityResponse.data) {
        setActivity(Array.isArray(activityResponse.data) ? activityResponse.data : [])
      }

      // Mock category data since we don't have this endpoint
      setCategoryData([
        { category: 'Art', sales: 240 },
        { category: 'Music', sales: 180 },
        { category: 'Video', sales: 220 },
        { category: 'Photo', sales: 200 },
      ])
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err)
      showError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Balance Diagnostics Tool */}
      <BalanceDiagnostics />
      
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold gradient-text mb-2">Dashboard</h1>
        <p className="text-gray-400">Track your earnings and content performance</p>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-spin opacity-30" />
            <div className="absolute inset-2 bg-dark-secondary rounded-full" />
          </div>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="grid md:grid-cols-4 gap-6"
          >
            <StatCard
              icon={Upload}
              label="Total Uploads"
              value={stats.totalUploads}
              change={Math.floor(Math.random() * 20) + 1}
              trend="up"
            />
            <StatCard
              icon={DollarSign}
              label="Total Earnings"
              value={stats.totalEarnings}
              change={Math.floor(Math.random() * 30) + 5}
              trend="up"
            />
            <StatCard
              icon={Eye}
              label="Total Views"
              value={stats.totalViews}
              change={Math.floor(Math.random() * 30) + 5}
              trend="up"
            />
            <StatCard
              icon={ShoppingCart}
              label="Total Sales"
              value={stats.totalSales}
              change={Math.floor(Math.random() * 30) + 5}
              trend="up"
            />
          </motion.div>

          {/* Charts Section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid lg:grid-cols-2 gap-6"
          >
            {/* Earnings Chart */}
            <div className="glass rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4">Earnings Trend</h3>
              {earningsData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={earningsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="earnings"
                      stroke="#0ea5e9"
                      strokeWidth={2}
                      dot={{ fill: '#0ea5e9' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-500">
                  No earnings data yet
                </div>
              )}
            </div>

            {/* Category Chart */}
            <div className="glass rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4">Sales by Category</h3>
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="category" stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="sales" fill="#8b5cf6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-500">
                  No sales data yet
                </div>
              )}
            </div>
          </motion.div>

          {/* Period Selector */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex justify-center gap-4"
          >
            {['week', 'month', 'year'].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-2 rounded-lg font-medium capitalize transition-all ${
                  period === p
                    ? 'bg-primary-500 bg-opacity-20 border border-primary-500 border-opacity-30'
                    : 'hover:bg-white hover:bg-opacity-10 border border-white border-opacity-10'
                }`}
              >
                {p}
              </button>
            ))}
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="glass rounded-xl p-6"
          >
            <h3 className="font-bold text-lg mb-4">Recent Activity</h3>
            {activity.length > 0 ? (
              <div className="space-y-3">
                {activity.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-3 border-b border-white border-opacity-5 last:border-0"
                  >
                    <div>
                      <p className="font-medium">{item.action || item.type}</p>
                      <p className="text-sm text-gray-500">
                        {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : item.time}
                      </p>
                    </div>
                    <p className="text-green-400">
                      {item.amount ? `+$${item.amount.toFixed(2)}` : '+$0.00'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-center py-8">No activity yet</p>
            )}
          </motion.div>

          {/* Recent Uploads */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="glass rounded-xl p-6"
          >
            <h3 className="font-bold text-lg mb-6">Recent Uploads</h3>
            {uploads.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {uploads.map((upload, i) => (
                  <motion.div
                    key={upload._id || i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.05 * i }}
                    className="group relative overflow-hidden rounded-lg"
                  >
                    {/* Image Thumbnail */}
                    <div className="aspect-square bg-gray-700 rounded-lg overflow-hidden relative">
                      {upload.thumbnail || upload.imageUrl || upload.mediaUrl ? (
                        <>
                          <img
                            src={upload.thumbnail || upload.imageUrl || upload.mediaUrl}
                            alt={upload.title || 'Upload'}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          {/* Overlay */}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center">
                            <div className="text-center px-2">
                              <p className="text-white font-bold text-sm mb-1 line-clamp-2">{upload.title || 'Untitled'}</p>
                              <p className="text-gray-300 text-xs">{upload.views || 0} views</p>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-600">
                          <div className="text-center">
                            <Upload size={24} className="text-white mx-auto mb-1" />
                            <p className="text-white text-xs font-medium">{upload.category || 'Content'}</p>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Info Label */}
                    <div className="mt-2">
                      <p className="text-sm font-medium text-white truncate">{upload.title || 'Untitled'}</p>
                      <p className="text-xs text-gray-400">
                        {upload.category && upload.category.charAt(0).toUpperCase() + upload.category.slice(1)}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Upload className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">No uploads yet</p>
                <a
                  href="/upload"
                  className="text-purple-400 hover:text-pink-400 font-semibold transition"
                >
                  Upload Content →
                </a>
              </div>
            )}
          </motion.div>
        </>
      )}
    </div>
  )
}
