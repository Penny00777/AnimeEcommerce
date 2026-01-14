import { Router } from 'express'
import {
  deleteMe,
  login,
  logout,
  me,
  signup,
  updateMe,
  requestPasswordReset,
  resetPassword,
  verifyEmail,
} from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

// Debug endpoint to check cookie handling (only in development)
if (process.env.NODE_ENV !== 'production') {
  router.get('/debug-cookies', (req, res) => {
    res.json({
      cookies: req.cookies,
      hasToken: !!req.cookies.token,
      headers: {
        cookie: req.headers.cookie,
        origin: req.headers.origin,
        referer: req.headers.referer,
      },
    })
  })
}

router.post('/signup', signup)
router.post('/login', login)
router.post('/logout', logout)
router.post('/forgot-password', requestPasswordReset)
router.post('/reset-password', resetPassword)
router.post('/verify-email', verifyEmail)
router.get('/me', requireAuth, me)
router.put('/me', requireAuth, updateMe)
router.patch('/me', requireAuth, updateMe)
router.delete('/me', requireAuth, deleteMe)

export default router
