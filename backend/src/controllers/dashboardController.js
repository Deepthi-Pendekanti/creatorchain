import Content from '../models/Content.js'
import Transaction from '../models/Transaction.js'
import { formatAddress } from '../utils/crypto.js'

export const getStats = async (req, res) => {
  try {
    const creator = req.user?.address
    
    if (!creator) {
      return res.status(401).json({ message: 'User not authenticated' })
    }

    const content = await Content.find({ creator: formatAddress(creator) }).catch(() => [])
    const transactions = await Transaction.find({
      $or: [
        { to: formatAddress(creator) },
        { from: formatAddress(creator) },
      ],
    }).catch(() => [])

    const totalViews = content.reduce((sum, c) => sum + (c.views || 0), 0)
    const totalEarnings = content.reduce((sum, c) => sum + (c.totalEarnings || 0), 0)

    res.json({
      totalEarnings: totalEarnings || 0,
      totalViews: totalViews || 0,
      totalUploads: content.length || 0,
      totalSales: transactions.filter((t) => t.to === formatAddress(creator)).length || 0,
      contentCount: content.length || 0,
    })
  } catch (error) {
    console.error('Dashboard getStats error:', error)
    res.status(500).json({ message: 'Failed to fetch stats' })
  }
}

export const getEarnings = async (req, res) => {
  try {
    const creator = req.user.address
    const { period = 'month' } = req.query

    // Generate mock data for now
    const earningsData = Array.from({ length: 7 }, (_, i) => ({
      date: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
      earnings: Math.random() * 100,
    }))

    res.json(earningsData)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getActivity = async (req, res) => {
  try {
    const creator = req.user?.address
    
    if (!creator) {
      return res.status(401).json({ message: 'User not authenticated' })
    }

    const transactions = await Transaction.find({
      $or: [
        { to: formatAddress(creator) },
        { from: formatAddress(creator) },
      ],
    })
      .sort('-createdAt')
      .limit(20)
      .catch(() => [])

    res.json(transactions || [])
  } catch (error) {
    console.error('Dashboard getActivity error:', error)
    res.status(500).json({ message: 'Failed to fetch activity' })
  }
}

export const getEarningsTrend = async (req, res) => {
  try {
    const creator = req.user.address

    // Generate mock trend data
    const trendData = Array.from({ length: 12 }, (_, i) => ({
      month: [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ][i],
      earnings: Math.random() * 500,
      sales: Math.floor(Math.random() * 50),
    }))

    res.json(trendData)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
