import mongoose from 'mongoose'

const connectDB = async () => {
  const maxRetries = 3
  let retries = 0

  while (retries < maxRetries) {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        retryWrites: true,
        ssl: true,
      })
      console.log('✅ MongoDB connected:', conn.connection.host)
      return conn
    } catch (error) {
      retries++
      console.error(`❌ MongoDB connection attempt ${retries}/${maxRetries} failed:`, error.message)
      
      if (retries < maxRetries) {
        console.log(`⏳ Retrying in 2 seconds...`)
        await new Promise(resolve => setTimeout(resolve, 2000))
      } else {
        console.warn('⚠️ MongoDB not available - running in test mode without persistence')
        return null
      }
    }
  }
}

export default connectDB
