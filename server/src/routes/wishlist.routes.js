import { Router } from 'express'
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} from '../controllers/wishlist.controller.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

router.get('/', getWishlist)
router.post('/add', addToWishlist)
router.post('/remove', removeFromWishlist)
router.delete('/clear', clearWishlist)

export default router

