import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import connectDB from './config/database.js'

// Import routes
import authRoutes from './routes/auth.js'
import contentRoutes from './routes/content.js'
import userRoutes from './routes/user.js'
import nftRoutes from './routes/nft.js'
import dashboardRoutes from './routes/dashboard.js'
import marketplaceRoutes from './routes/marketplace.js'
import notificationRoutes from './routes/notifications.js'
import activityRoutes from './routes/activity.js'

dotenv.config()

const app = express()

// Connect to Database (non-blocking)
connectDB().catch(err => {
  console.warn('⚠️ Database connection warning:', err.message)
  // Continue running even if database fails
})

// Middleware
app.use(helmet())
app.use(cors())
app.use(morgan('combined'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/content', contentRoutes)
app.use('/api/user', userRoutes)
app.use('/api/nft', nftRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/marketplace', marketplaceRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/activity', activityRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'CreatorChain API is running' })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// Error handler
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: 'Internal server error', error: err.message })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`)
  console.log(`API: http://localhost:${PORT}/api`)
})
