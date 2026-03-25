import { Link } from 'react-router-dom'
import { Bell, LogOut, User, Moon, Sun, RotateCw, Coins } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useWallet } from '../../context/WalletContext'
import { useAuth } from '../../context/AuthContext'
import { useNotification } from '../../context/NotificationContext'
import { formatAddress } from '../../utils/helpers'

export default function Navbar() {
  const { account, connectWallet, disconnectWallet, isConnected, balance, refetchBalance } = useWallet()
  const { logout } = useAuth()
  const { success: showSuccess } = useNotification()
  const { notifications } = useNotification()
  const [isDark, setIsDark] = useState(true)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  // Auto-refresh balance every 10 seconds when wallet is connected
  useEffect(() => {
    if (!isConnected) return

    // Initial refresh on component mount
    const initialRefresh = async () => {
      try {
        setRefreshing(true)
        await refetchBalance()
      } catch (err) {
        console.error('Initial balance fetch failed:', err)
      } finally {
        setRefreshing(false)
      }
    }

    initialRefresh()

    // Set up periodic refresh (every 10 seconds)
    const interval = setInterval(async () => {
      try {
        await refetchBalance()
      } catch (err) {
        console.error('Periodic balance refresh failed:', err)
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [isConnected, refetchBalance])

  const handleLogout = () => {
    logout()
    disconnectWallet()
    setShowUserMenu(false)
  }

  const handleRefreshBalance = async () => {
    try {
      setRefreshing(true)
      const updatedBalance = await refetchBalance()
      if (updatedBalance !== undefined) {
        showSuccess(`✅ Balance updated: ${updatedBalance.toFixed(4)} ETH`)
      }
    } catch (err) {
      console.error('Failed to refresh balance:', err)
    } finally {
      setRefreshing(false)
    }
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <nav className="sticky top-0 z-40 border-b border-white border-opacity-10 glass-dark">
      <div className="h-16 px-6 flex items-center justify-between">
        {/* Left Section - Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              placeholder="Search creators, content..."
              className="w-full bg-white bg-opacity-5 border border-white border-opacity-10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <Link
            to="/notifications"
            className="relative p-2 rounded-lg hover:bg-white hover:bg-opacity-10 transition-all"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </Link>

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-lg hover:bg-white hover:bg-opacity-10 transition-all"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Wallet Connection */}
          {!isConnected ? (
            <button
              onClick={connectWallet}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg font-medium hover:shadow-lg transition-all"
            >
              Connect Wallet
            </button>
          ) : (
            <div className="flex items-center gap-4">
              {/* Balance Display with Refresh - MetaMask Style */}
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg glass hover:bg-white hover:bg-opacity-15 transition-all group border border-white border-opacity-5">
                {/* ETH Logo */}
                <div className="flex items-center justify-center w-6 h-6 bg-gradient-to-b from-gray-600 to-gray-700 rounded-full">
                  <Coins size={14} className="text-orange-400" />
                </div>
                
                {/* Ethereum Label and Balance */}
                <div className="flex flex-col">
                  <span className="text-xs text-gray-400 font-medium">Ethereum</span>
                  <span className={`text-sm font-bold tracking-wide ${balance === 0 ? 'text-red-400' : 'text-white'}`}>
                    {balance !== undefined && balance !== null ? balance.toFixed(6) : '0.000000'} ETH
                  </span>
                </div>
                
                {balance === 0 && (
                  <span className="text-xs text-red-400 font-semibold ml-1 animate-pulse" title="0 balance - Fund your Ganache account">
                    ⚠️
                  </span>
                )}
                
                <button
                  onClick={handleRefreshBalance}
                  disabled={refreshing}
                  className={`ml-auto p-1 rounded transition-all ${
                    refreshing
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:bg-white hover:bg-opacity-20 opacity-60 hover:opacity-100'
                  }`}
                  title="Refresh balance from Ganache"
                >
                  <RotateCw size={14} className={refreshing ? 'animate-spin' : ''} />
                </button>
              </div>

              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg glass hover:bg-white hover:bg-opacity-15 transition-all"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-600" />
                  <span className="text-sm font-medium">{formatAddress(account)}</span>
                </button>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 rounded-lg glass-dark shadow-xl border border-white border-opacity-10 py-2 z-50">
                    <Link
                      to={`/profile/${account}`}
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-white hover:bg-opacity-10"
                    >
                      <User size={16} />
                      <span>View Profile</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-white hover:bg-opacity-10"
                    >
                      <LogOut size={16} />
                      <span>Disconnect</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
