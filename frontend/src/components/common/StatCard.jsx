import { motion } from 'framer-motion'
import { Users, Heart, TrendingUp } from 'lucide-react'

export default function StatCard({ icon: Icon, label, value, change, trend }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="glass rounded-xl p-6"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm font-medium mb-1">{label}</p>
          <p className="text-2xl font-bold gradient-text">{value}</p>
          {change && (
            <p className={`text-xs mt-2 ${trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
              {trend === 'up' ? '↑' : '↓'} {change} from last month
            </p>
          )}
        </div>
        <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 bg-opacity-20">
          <Icon size={24} className="text-primary-400" />
        </div>
      </div>
    </motion.div>
  )
}
