import mongoose from 'mongoose'
import { MONGODB_URI } from './env.js'

export async function connectDatabase() {
  try {
    await mongoose.connect(MONGODB_URI, {
      autoIndex: true,
    })
    // eslint-disable-next-line no-console
    console.log('✅ Connected to MongoDB')
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('❌ MongoDB connection error', error)
    process.exit(1)
  }
}
