import { Router } from 'express'
import {
  createOrder,
  getOrderById,
  listAllOrders,
  listMyOrders,
  updateOrderStatus,
  payForOrder,
  requestCancelOrder,
  markOrderReceived,
  requestReturn,
  addOrderItemReview,
  approveCancelOrder,
  approveReturnOrder,
  approveRefundOrder,
  verifyEsewaPayment,
} from '../controllers/order.controller.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'

const router = Router()

// User routes
router.post('/', requireAuth, createOrder)
router.get('/mine', requireAuth, listMyOrders)
router.get('/:id', requireAuth, getOrderById)
router.post('/:id/pay', requireAuth, payForOrder)
router.post('/:id/esewa-verify', requireAuth, verifyEsewaPayment)
router.post('/:id/cancel', requireAuth, requestCancelOrder)
router.post('/:id/received', requireAuth, markOrderReceived)
router.post('/:id/return', requireAuth, requestReturn)
router.post('/:id/items/:itemId/review', requireAuth, addOrderItemReview)

// Admin routes
router.get('/', requireAuth, requireAdmin, listAllOrders)
router.patch('/:id/status', requireAuth, requireAdmin, updateOrderStatus)
router.post('/:id/approve-cancel', requireAuth, requireAdmin, approveCancelOrder)
router.post('/:id/approve-return', requireAuth, requireAdmin, approveReturnOrder)
router.post('/:id/approve-refund', requireAuth, requireAdmin, approveRefundOrder)

export default router
