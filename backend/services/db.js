const mongoose = require('mongoose')

let isConnecting = false

const connectDB = async () => {
  if (isConnecting) return
  isConnecting = true
  
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 60000,
      maxPoolSize: 10,
      retryWrites: true,
      heartbeatFrequencyMS: 10000,
    })
    console.log('MongoDB connected successfully')
  } catch (error) {
    console.log('MongoDB connection failed:', error.message)
    console.log('Retrying in 10 seconds...')
    setTimeout(() => { isConnecting = false; connectDB() }, 10000)
    return
  }
  isConnecting = false
}

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected — reconnecting...')
  setTimeout(() => { isConnecting = false; connectDB() }, 5000)
})

mongoose.connection.on('error', (err) => {
  console.log('MongoDB error:', err.message)
})

module.exports = connectDB