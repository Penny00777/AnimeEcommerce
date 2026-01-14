import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import { connectDatabase } from './config/db.js'
import { PORT, CLIENT_ORIGIN } from './config/env.js'
import authRoutes from './routes/auth.routes.js'
import productRoutes from './routes/product.routes.js'
import cartRoutes from './routes/cart.routes.js'
import wishlistRoutes from './routes/wishlist.routes.js'
import orderRoutes from './routes/order.routes.js'
import addressRoutes from './routes/address.routes.js'
import userRoutes from './routes/user.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import errorHandler from './middleware/errorHandler.js'
import securityHeaders from './middleware/securityHeaders.js'

const app = express()

// Security headers
app.use(securityHeaders)

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  }),
)
app.use(express.json())
app.use(cookieParser())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Animewebsite API running' })
})

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/cart', cartRoutes)
app.use('/api/wishlist', wishlistRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/address', addressRoutes)
app.use('/api/users', userRoutes)
app.use('/api/notifications', notificationRoutes)

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found' })
})

app.use(errorHandler)

connectDatabase().then(() => {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`🚀 Server listening on http://localhost:${PORT}`)
  })
})
