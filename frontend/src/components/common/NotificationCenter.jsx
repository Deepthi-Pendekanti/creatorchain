import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react'
import { useNotification } from '../../context/NotificationContext'

const notificationIcons = {
  error: AlertCircle,
  success: CheckCircle,
  info: Info,
  warning: AlertTriangle,
}

const notificationColors = {
  error: 'bg-red-500 bg-opacity-20 border-red-500 border-opacity-30 text-red-400',
  success: 'bg-green-500 bg-opacity-20 border-green-500 border-opacity-30 text-green-400',
  info: 'bg-blue-500 bg-opacity-20 border-blue-500 border-opacity-30 text-blue-400',
  warning: 'bg-yellow-500 bg-opacity-20 border-yellow-500 border-opacity-30 text-yellow-400',
}

export default function NotificationCenter() {
  const { notifications, removeNotification } = useNotification()

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {notifications.map((notification) => {
          const Icon = notificationIcons[notification.type] || Info
          const colorClass = notificationColors[notification.type] || notificationColors.info

          return (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${colorClass} glass-dark max-w-md`}
            >
              <Icon size={20} />
              <p className="text-sm flex-1">{notification.message}</p>
              <button
                onClick={() => removeNotification(notification.id)}
                className="p-1 hover:bg-white hover:bg-opacity-10 rounded transition-colors"
              >
                <X size={16} />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
