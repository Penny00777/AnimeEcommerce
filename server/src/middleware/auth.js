import { verifyToken } from '../utils/jwt.js'
import User from '../models/User.js'

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    const bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7)
      : null
    const token = req.cookies.token || bearerToken

    if (!token) {
      if (process.env.NODE_ENV !== 'production') {
        // eslint-disable-next-line no-console
        console.log('Auth failed: No token found')
      }
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const decoded = verifyToken(token)
    const user = await User.findById(decoded.sub).select('name email role avatar')
    if (!user) {
      if (process.env.NODE_ENV !== 'production') {
        // eslint-disable-next-line no-console
        console.log('Auth failed: User not found', { userId: decoded.sub })
      }
      return res.status(401).json({ message: 'User not found' })
    }

    req.userId = user.id
    req.user = user
    return next()
  } catch (error) {
    console.error('Auth failed: Token verification error', {
      error: error.message,
      name: error.name,
    })
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' })
  }
  return next()
}
