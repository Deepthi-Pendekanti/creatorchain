import express from 'express'
import Activity from '../models/Activity.js'
import { verifyToken } from '../middleware/auth.js'

const router = express.Router()

// Get activity feed
router.get('/feed', async (req, res) => {
  try {
    const { limit = 20, skip = 0, type, userId } = req.query

    const filter = {}
    if (type) filter.type = type
    if (userId) filter.$or = [{ user: userId }, { target: userId }]

    const activities = await Activity.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('contentId', 'title category thumbnail')
      .catch(() => [])

    const total = await Activity.countDocuments(filter).catch(() => 0)

    res.json({
      activities: activities || [],
      total: total || 0,
      pages: Math.ceil((total || 0) / parseInt(limit)),
    })
  } catch (error) {
    console.error('Activity feed error:', error)
    res.json({
      activities: [],
      total: 0,
      pages: 0,
    })
  }
})

// Get user activity
router.get('/user/:address', async (req, res) => {
  try {
    const { address } = req.params
    const { limit = 20, skip = 0 } = req.query

    const activities = await Activity.find({
      $or: [{ user: address }, { target: address }],
    })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('contentId', 'title category thumbnail')
      .catch(() => [])

    res.json(activities || [])
  } catch (error) {
    console.error('Error fetching user activity:', error)
    res.json([])
  }
})

// Get trending activities (most liked/purchased)
router.get('/trending', async (req, res) => {
  try {
    const { limit = 10 } = req.query

    // Get activities grouped by content
    const trendingActivities = await Activity.aggregate([
      { $match: { type: { $in: ['like', 'purchase'] } } },
      {
        $group: {
          _id: '$contentId',
          count: { $sum: 1 },
          type: { $push: '$type' },
          latestTimestamp: { $max: '$timestamp' },
        },
      },
      { $sort: { count: -1, latestTimestamp: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'contents',
          localField: '_id',
          foreignField: '_id',
          as: 'content',
        },
      },
    ]).catch(() => [])

    res.json(trendingActivities || [])
  } catch (error) {
    console.error('Error fetching trending activities:', error)
    res.json([])
  }
})

// Get activity summary (for dashboard)
router.get('/summary/:address', verifyToken, async (req, res) => {
  try {
    const { address } = req.params

    // Get recent activities
    const recentActivities = await Activity.find({
      $or: [{ user: address }, { target: address }],
    })
      .sort({ timestamp: -1 })
      .limit(10)
      .populate('contentId', 'title category')
      .catch(() => [])

    // Get activity counts by type
    const activityCounts = await Activity.aggregate([
      {
        $match: {
          $or: [{ user: address }, { target: address }],
        },
      },
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]).catch(() => [])

    res.json({
      recent: recentActivities || [],
      summary: activityCounts || [],
    })
  } catch (error) {
    console.error('Error fetching activity summary:', error)
    res.json({
      recent: [],
      summary: [],
    })
  }
})

export default router
