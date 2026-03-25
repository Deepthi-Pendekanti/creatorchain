import { useState } from 'react'
import { motion } from 'framer-motion'
import { Save, Eye, EyeOff } from 'lucide-react'
import { useWallet } from '../context/WalletContext'
import { useNotification } from '../context/NotificationContext'

export default function Settings() {
  const { account } = useWallet()
  const { success } = useNotification()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    username: 'creator_12345',
    email: 'creator@example.com',
    bio: 'Digital creator & artist',
    website: 'https://example.com',
    royalty: 10,
    walletAddress: account,
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    success('Settings updated successfully!')
  }

  return (
    <div className="max-w-2xl space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold gradient-text mb-2">Settings</h1>
        <p className="text-gray-400">Manage your profile and preferences</p>
      </motion.div>

      {/* Forms */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="space-y-6"
      >
        {/* Profile Settings */}
        <form onSubmit={handleSubmit} className="glass rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-bold mb-6">Profile Information</h2>

          <div>
            <label className="block text-sm font-bold mb-2">Username</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData((prev) => ({ ...prev, username: e.target.value }))}
              className="w-full bg-dark-800 border border-white border-opacity-10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary-500"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                className="w-full bg-dark-800 border border-white border-opacity-10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-2">Website</label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
                className="w-full bg-dark-800 border border-white border-opacity-10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-2">Bio</label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
              rows={3}
              className="w-full bg-dark-800 border border-white border-opacity-10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary-500"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg font-bold"
          >
            <Save size={20} />
            Save Changes
          </motion.button>
        </form>

        {/* Wallet Settings */}
        <div className="glass rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-bold mb-6">Wallet Settings</h2>

          <div>
            <label className="block text-sm font-bold mb-2">Connected Wallet</label>
            <div className="bg-dark-800 border border-white border-opacity-10 rounded-lg px-4 py-3 flex items-center justify-between">
              <span className="font-mono">{account || 'Not connected'}</span>
              <span className="text-xs px-3 py-1 bg-green-500 bg-opacity-20 text-green-400 rounded">
                Connected
              </span>
            </div>
          </div>

          <div className="bg-blue-500 bg-opacity-10 border border-blue-500 border-opacity-30 rounded-lg p-4">
            <p className="text-sm text-blue-300">
              💡 Your wallet address is used for receiving NFT royalties and payments.
            </p>
          </div>
        </div>

        {/* Monetization Settings */}
        <form className="glass rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-bold mb-6">Monetization</h2>

          <div>
            <label className="block text-sm font-bold mb-2">Creator Royalty (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.royalty}
              onChange={(e) => setFormData((prev) => ({ ...prev, royalty: parseInt(e.target.value) }))}
              className="w-full bg-dark-800 border border-white border-opacity-10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary-500"
            />
            <p className="text-xs text-gray-400 mt-2">
              Earn {formData.royalty}% every time your NFT is resold
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg font-bold"
          >
            <Save size={20} />
            Save Settings
          </motion.button>
        </form>

        {/* Privacy Settings */}
        <div className="glass rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-bold mb-6">Privacy & Security</h2>

          <div className="space-y-3">
            {[
              { label: 'Profile Visibility', setting: 'Public' },
              { label: 'Show Email', setting: 'Off' },
              { label: 'Allow Messages', setting: 'On' },
              { label: '2FA Authentication', setting: 'Not Enabled' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-white border-opacity-5 last:border-0">
                <span className="font-medium">{item.label}</span>
                <span className="text-sm text-gray-400">{item.setting}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Danger Zone */}
        <div className="glass rounded-xl p-6 border-l-4 border-red-500">
          <h2 className="text-xl font-bold mb-6 text-red-400">Danger Zone</h2>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-2 bg-red-500 bg-opacity-20 border border-red-500 border-opacity-30 text-red-400 rounded-lg font-bold hover:bg-opacity-30 transition-all"
          >
            Delete Account
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}
