import { Router } from 'express'
import {
  getCart,
  upsertCart,
  addToCart,
  updateCartItem,
  removeCartItem,
} from '../controllers/cart.controller.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

router.get('/', getCart)
router.put('/', upsertCart)
router.post('/add', addToCart)
router.put('/update', updateCartItem)
router.delete('/:productId', removeCartItem)

export default router
