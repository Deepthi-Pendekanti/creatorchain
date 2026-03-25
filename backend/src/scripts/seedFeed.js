import mongoose from 'mongoose'
import dotenv from 'dotenv'
import Transaction from '../models/Transaction.js'
import Activity from '../models/Activity.js'
import Content from '../models/Content.js'
import User from '../models/User.js'
import crypto from 'crypto'

dotenv.config()

const activityTypes = ['like', 'purchase', 'view', 'share', 'comment', 'follow']

const activityMessages = {
  like: 'liked',
  purchase: 'purchased',
  view: 'viewed',
  share: 'shared',
  comment: 'commented on',
  follow: 'followed',
}

const seedFeed = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/creatorchain'

    console.log('🔗 Connecting to MongoDB...')
    await mongoose.connect(mongoUri)
    console.log('✅ Connected to MongoDB')

    // Get existing creators and content
    console.log('📋 Loading existing data...')
    const creators = await User.find().limit(5).catch(() => [])
    const contents = await Content.find({ published: true }).limit(10).catch(() => [])

    if (creators.length === 0 || contents.length === 0) {
      console.log('⚠️  Not enough creators or content. Please run seed marketplace first.')
      process.exit(0)
    }

    console.log(`✅ Found ${creators.length} creators and ${contents.length} content items`)

    // Clear existing activity and transactions
    console.log('🗑️  Clearing existing activity and transactions...')
    await Transaction.deleteMany({})
    try {
      await Activity.deleteMany({})
    } catch (e) {
      // Activity model might not exist yet, that's ok
    }
    console.log('✅ Cleared existing data')

    // Create realistic activity feed
    console.log('📊 Creating activity feed...')
    let activityCount = 0
    const now = new Date()

    // For each creator, create activities on their content
    for (const creator of creators) {
      // Create transactions (purchases)
      const purchaseCount = Math.floor(Math.random() * 8) + 2
      for (let i = 0; i < purchaseCount; i++) {
        const buyer = creators[Math.floor(Math.random() * creators.length)]
        if (buyer.address === creator.address) continue

        const content = contents[Math.floor(Math.random() * contents.length)]
        const amount = parseFloat((Math.random() * 0.5 + 0.1).toFixed(2))

        const transaction = await Transaction.create({
          from: buyer.address,
          to: creator.address,
          amount,
          type: 'purchase',
          contentId: content._id,
          timestamp: new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000),
          status: 'confirmed',
          transactionHash: '0x' + crypto.randomBytes(32).toString('hex'),
          blockNumber: Math.floor(Math.random() * 19000000) + 18000000,
        })

        activityCount++
      }

      // Create likes on content
      for (const content of contents.slice(0, 5)) {
        const liker = creators[Math.floor(Math.random() * creators.length)]
        if (!content.likes.includes(liker.address)) {
          content.likes.push(liker.address)
          await content.save()
        }
      }
    }

    console.log(`✅ Created ${activityCount} transactions`)

    // Create detailed activity entries if Activity model exists
    let detailedActivityCount = 0
    try {
      const activities = []

      // Create view activities
      for (let i = 0; i < 15; i++) {
        const viewer = creators[Math.floor(Math.random() * creators.length)]
        const content = contents[Math.floor(Math.random() * contents.length)]

        activities.push({
          user: viewer.address,
          type: 'view',
          contentId: content._id,
          target: content.creator,
          metadata: {
            contentTitle: content.title,
            contentType: content.category,
          },
          timestamp: new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        })
      }

      // Create like activities
      for (let i = 0; i < 12; i++) {
        const liker = creators[Math.floor(Math.random() * creators.length)]
        const content = contents[Math.floor(Math.random() * contents.length)]

        activities.push({
          user: liker.address,
          type: 'like',
          contentId: content._id,
          target: content.creator,
          metadata: {
            contentTitle: content.title,
            contentType: content.category,
          },
          timestamp: new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        })
      }

      // Create follow activities
      for (let i = 0; i < 8; i++) {
        const follower = creators[Math.floor(Math.random() * creators.length)]
        const followee = creators[Math.floor(Math.random() * creators.length)]

        if (follower.address !== followee.address) {
          activities.push({
            user: follower.address,
            type: 'follow',
            target: followee.address,
            metadata: {
              targetName: followee.username,
            },
            timestamp: new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000),
          })
        }
      }

      // Create share activities
      for (let i = 0; i < 6; i++) {
        const sharer = creators[Math.floor(Math.random() * creators.length)]
        const content = contents[Math.floor(Math.random() * contents.length)]

        activities.push({
          user: sharer.address,
          type: 'share',
          contentId: content._id,
          metadata: {
            contentTitle: content.title,
            platform: ['twitter', 'facebook', 'instagram'][Math.floor(Math.random() * 3)],
          },
          timestamp: new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        })
      }

      if (activities.length > 0) {
        await Activity.insertMany(activities)
        detailedActivityCount = activities.length
        console.log(`✅ Created ${detailedActivityCount} detailed activity entries`)
      }
    } catch (e) {
      console.log('ℹ️  Activity model not found, skipping detailed activities')
    }

    // Update content views to be more realistic
    console.log('📈 Updating content views...')
    for (const content of contents) {
      const randomViews = Math.floor(Math.random() * 15000) + 500
      content.views = randomViews
      content.likes = Array(Math.floor(Math.random() * 500) + 10)
        .fill(0)
        .map(() => creators[Math.floor(Math.random() * creators.length)].address)
      await content.save()
    }
    console.log(`✅ Updated content views`)

    console.log('\n🎉 Feed seeding completed successfully!')
    console.log(`📊 Summary:`)
    console.log(`  - Transactions: ${activityCount}`)
    console.log(`  - Activity entries: ${detailedActivityCount}`)
    console.log(`  - Creators active: ${creators.length}`)
    console.log(`  - Content with activity: ${contents.length}`)

    process.exit(0)
  } catch (error) {
    console.error('❌ Error seeding feed:', error)
    process.exit(1)
  }
}

seedFeed()
