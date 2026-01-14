import https from 'https'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import Cart from '../models/Cart.js'
import {
  ESEWA_BASE_URL,
  ESEWA_MERCHANT_CODE,
  ESEWA_SUCCESS_URL,
  ESEWA_FAILURE_URL,
} from '../config/env.js'
import { sendEmail, orderPlacedEmail, orderStatusEmail, orderCancelledEmail, refundEmails } from '../utils/email.js'
import { createNotification } from '../utils/notifications.js'

function buildEsewaRedirectPayload(order) {
  const totalNumber = Number(order.total ?? 0)
  const amount = Number.isFinite(totalNumber) ? Number(totalNumber.toFixed(2)) : 0

  return {
    paymentUrl: `${ESEWA_BASE_URL}/epay/main`,
    params: {
      amt: amount,
      psc: 0,
      pdc: 0,
      txAmt: 0,
      tAmt: amount,
      pid: order.id,
      scd: ESEWA_MERCHANT_CODE,
      su: ESEWA_SUCCESS_URL,
      fu: ESEWA_FAILURE_URL,
    },
  }
}

function verifyEsewaTransaction({ amount, orderId, referenceId }) {
  return new Promise((resolve, reject) => {
    const amtValue = Number.isFinite(Number(amount)) ? String(amount) : '0'

    const params = new URLSearchParams({
      amt: amtValue,
      pid: orderId,
      scd: ESEWA_MERCHANT_CODE,
      rid: referenceId,
    })

    const data = params.toString()
    const url = new URL('/epay/transrec', ESEWA_BASE_URL)

    const request = https.request(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(data),
        },
      },
      (response) => {
        let body = ''
        response.setEncoding('utf8')
        response.on('data', (chunk) => {
          body += chunk
        })
        response.on('end', () => {
          const statusCode = response.statusCode || 500
          const success =
            statusCode === 200 &&
            (body.includes('<response_code>Success</response_code>') ||
              body.includes('<response_code>SUCCESS</response_code>'))

          resolve({ success, raw: body, statusCode })
        })
      },
    )

    request.on('error', (error) => {
      reject(error)
    })

    request.write(data)
    request.end()
  })
}

async function notifyOrderChange(order, options = {}) {
  try {
    await order.populate('user', 'name email')
    const user = order.user
    if (!user || !user.email) return

    const status = options.status || order.status

    if (options.mode === 'cancelled' || status === 'cancelled') {
      const template = orderCancelledEmail({ orderId: order.id })
      await sendEmail({ to: user.email, ...template })
    } else if (options.refundMode) {
      const template = refundEmails({ orderId: order.id, mode: options.refundMode })
      await sendEmail({ to: user.email, ...template })
    } else {
      const template = orderStatusEmail({ orderId: order.id, status })
      await sendEmail({ to: user.email, ...template })
    }

    await createNotification(order.user, {
      title: 'Order update',
      message: `Order ${order.id} is now ${status}.`,
      type: 'order',
      meta: { orderId: order.id, status },
    })
  } catch (error) {
    // ignore notification failures
  }
}

// Create a new order for the authenticated user
export async function createOrder(req, res, next) {
  try {
    const { items, paymentInfo, shippingAddress, paymentMethod, totalPrice } = req.body || {}

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order items are required' })
    }

    const normalizedPaymentMethod =
      typeof paymentMethod === 'string' && paymentMethod.toUpperCase() === 'ESEWA'
        ? 'ESEWA'
        : 'COD'

    const productIds = items.map((item) => item.productId)
    const products = await Product.find({ _id: { $in: productIds } })

    const productMap = new Map(products.map((p) => [String(p.id), p]))

    const orderItems = []
    let subtotal = 0

    for (const item of items) {
      const product = productMap.get(String(item.productId))
      if (!product) {
        return res.status(400).json({ message: 'One or more products no longer exist' })
      }
      const quantity = Math.max(1, item.quantity ?? 1)
      const price = product.price
      orderItems.push({
        product: product.id,
        quantity,
        variant: item.variant ?? '',
        price,
      })
      subtotal += price * quantity
    }

    const shippingFee = orderItems.length > 0 ? 5 : 0
    const total = subtotal + shippingFee

    if (typeof totalPrice === 'number' && Number.isFinite(totalPrice)) {
      const expected = Math.round(total * 100)
      const provided = Math.round(totalPrice * 100)
      if (expected !== provided) {
        return res.status(400).json({ message: 'Total price mismatch' })
      }
    }

    if (!shippingAddress || typeof shippingAddress !== 'object') {
      return res.status(400).json({ message: 'Shipping address is required' })
    }

    const {
      fullName,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
    } = shippingAddress

    if (!fullName || !phone || !addressLine1 || !city || !state || !postalCode || !country) {
      return res.status(400).json({ message: 'Shipping address is incomplete' })
    }

    const normalizedShippingAddress = {
      fullName,
      phone,
      addressLine1,
      addressLine2: addressLine2 || '',
      city,
      state,
      postalCode,
      country,
    }

    const now = new Date()

    const initialStatus = normalizedPaymentMethod === 'ESEWA' ? 'pending_payment' : 'processing'

    const orderPayload = {
      user: req.userId,
      items: orderItems,
      total,
      status: initialStatus,
      paymentInfo: {
        ...(paymentInfo || {}),
        provider: normalizedPaymentMethod === 'ESEWA' ? 'esewa' : 'cod',
      },
      shippingAddress: normalizedShippingAddress,
    }

    if (orderPayload.status === 'paid') {
      orderPayload.paymentInfo.paidAt = orderPayload.paymentInfo.paidAt || now
    }

    const order = await Order.create(orderPayload)

    try {
      await Cart.findOneAndUpdate(
        { user: req.userId },
        { $set: { items: [] } },
        { new: true },
      )
    } catch (cartError) {
      // ignore cart clear failures
    }

    const responseBody = { order }

    if (normalizedPaymentMethod === 'ESEWA') {
      responseBody.esewa = buildEsewaRedirectPayload(order)
    }

    try {
      const user = req.user
      if (user && user.email) {
        const itemsForEmail = orderItems.map((item) => {
          const product = productMap.get(String(item.product))
          return {
            name: product?.name || 'Item',
            price: item.price,
            quantity: item.quantity,
          }
        })

        const template = orderPlacedEmail({
          orderId: order.id,
          total,
          items: itemsForEmail,
          shippingAddress: normalizedShippingAddress,
          paymentMethod: normalizedPaymentMethod,
        })

        await sendEmail({ to: user.email, ...template })
      }

      await createNotification(req.userId, {
        title: 'Order placed',
        message: `Your order ${order.id} has been placed and is being processed.`,
        type: 'order',
        meta: { orderId: order.id, status: order.status, total: order.total },
      })
    } catch (notifyError) {
      // ignore failures
    }

    return res.status(201).json(responseBody)
  } catch (error) {
    return next(error)
  }
}

// Get a single order (owner or admin)
export async function getOrderById(req, res, next) {
  try {
    const { id } = req.params
    const order = await Order.findById(id).populate('items.product').populate('user', 'name email')
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (req.user.role !== 'admin' && String(order.user.id) !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to view this order' })
    }

    return res.json({ order })
  } catch (error) {
    return next(error)
  }
}

// List all orders for the current user
export async function listMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .populate('items.product')
    return res.json({ orders })
  } catch (error) {
    return next(error)
  }
}

// Admin: list all orders
export async function listAllOrders(req, res, next) {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('user', 'name email')
      .populate('items.product')
    return res.json({ orders })
  } catch (error) {
    return next(error)
  }
}

// Admin: update order status
export async function updateOrderStatus(req, res, next) {
  try {
    const { id } = req.params
    const { status, paymentInfo, shipping } = req.body || {}

    const allowedStatuses = [
      'pending_payment',
      'paid',
      'processing',
      'shipped',
      'delivered',
      'completed',
      'cancelled',
      'returned',
      'refunded',
    ]

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' })
    }

    const order = await Order.findById(id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    order.status = status
    const now = new Date()

    if (status === 'paid') {
      order.paymentInfo = {
        ...(order.paymentInfo || {}),
        ...(paymentInfo || {}),
        paidAt: order.paymentInfo?.paidAt || now,
      }
    }

    if (status === 'shipped') {
      order.shipping = {
        ...(order.shipping || {}),
        ...(shipping || {}),
        shippedAt: order.shipping?.shippedAt || now,
      }
    }

    if (status === 'delivered') {
      order.shipping = {
        ...(order.shipping || {}),
        ...(shipping || {}),
        deliveredAt: order.shipping?.deliveredAt || now,
      }
    }

    if (status === 'cancelled') {
      order.cancelledAt = order.cancelledAt || now
      order.cancelRequested = false
    }

    if (status === 'returned') {
      order.returnApprovedAt = order.returnApprovedAt || now
      order.returnedAt = order.returnedAt || now
      order.returnRequested = false
    }

    if (status === 'refunded') {
      order.refundedAt = order.refundedAt || now
    }

    await order.save()

    await notifyOrderChange(order, { status })

    return res.json({ order })
  } catch (error) {
    return next(error)
  }
}

export async function verifyEsewaPayment(req, res, next) {
  try {
    const { id } = req.params
    const { amount, refId } = req.body || {}

    if (!refId) {
      return res.status(400).json({ message: 'refId is required' })
    }

    const order = await Order.findById(id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (String(order.user) !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this order' })
    }

    if (order.status !== 'pending_payment') {
      return res.status(400).json({ message: 'Order is not pending payment' })
    }

    const expectedAmount = Number(order.total ?? 0)
    const verifyAmount = Number.isFinite(Number(amount)) ? Number(amount) : expectedAmount

    const verification = await verifyEsewaTransaction({
      amount: verifyAmount,
      orderId: order.id,
      referenceId: refId,
    })

    if (!verification.success) {
      return res.status(400).json({ message: 'Esewa payment verification failed' })
    }

    const now = new Date()
    order.status = 'paid'
    order.paymentInfo = {
      ...(order.paymentInfo || {}),
      provider: 'esewa',
      reference: refId,
      raw: {
        ...(order.paymentInfo?.raw || {}),
        esewa: verification.raw,
      },
      paidAt: now,
    }

    await order.save()

    await notifyOrderChange(order, { status: 'paid' })

    return res.json({ order })
  } catch (error) {
    return next(error)
  }
}

export async function payForOrder(req, res, next) {
  try {
    const { id } = req.params
    const { provider, reference, raw } = req.body || {}

    const order = await Order.findById(id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (String(order.user) !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this order' })
    }

    if (order.status !== 'pending_payment') {
      return res.status(400).json({ message: 'Order is not pending payment' })
    }

    const now = new Date()
    order.status = 'paid'
    order.paymentInfo = {
      ...(order.paymentInfo || {}),
      provider: provider || order.paymentInfo?.provider || 'manual',
      reference: reference || order.paymentInfo?.reference || '',
      raw: raw || order.paymentInfo?.raw,
      paidAt: now,
    }

    await order.save()

    return res.json({ order })
  } catch (error) {
    return next(error)
  }
}

export async function requestCancelOrder(req, res, next) {
  try {
    const { id } = req.params
    const { reason } = req.body || {}

    const order = await Order.findById(id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (String(order.user) !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this order' })
    }

    if (['cancelled', 'returned', 'refunded'].includes(order.status)) {
      return res.status(400).json({ message: 'Order is already closed' })
    }

    if (order.cancelRequested && !order.cancelledAt) {
      return res.status(400).json({ message: 'Cancellation has already been requested' })
    }

    const now = new Date()
    order.cancelRequested = true
    order.cancelRequestedAt = now
    if (reason && typeof reason === 'string') {
      order.cancelReason = reason
    }

    if (order.status === 'pending_payment') {
      order.status = 'cancelled'
      order.cancelledAt = now
      order.cancelRequested = false
    }

    await order.save()

    return res.json({ order })
  } catch (error) {
    return next(error)
  }
}

export async function markOrderReceived(req, res, next) {
  try {
    const { id } = req.params

    const order = await Order.findById(id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (String(order.user) !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this order' })
    }

    if (!['shipped', 'delivered'].includes(order.status)) {
      return res.status(400).json({ message: 'Order has not been shipped yet' })
    }

    const now = new Date()
    order.status = 'completed'
    order.shipping = {
      ...(order.shipping || {}),
      deliveredAt: order.shipping?.deliveredAt || now,
    }

    await order.save()

    return res.json({ order })
  } catch (error) {
    return next(error)
  }
}

export async function requestReturn(req, res, next) {
  try {
    const { id } = req.params
    const { reason } = req.body || {}

    const order = await Order.findById(id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (String(order.user) !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this order' })
    }

    if (!['delivered', 'completed'].includes(order.status)) {
      return res.status(400).json({ message: 'Order is not delivered yet' })
    }

    if (!reason || typeof reason !== 'string') {
      return res.status(400).json({ message: 'Return reason is required' })
    }

    if (order.returnRequested) {
      return res.status(400).json({ message: 'Return has already been requested' })
    }

    const now = new Date()
    order.returnRequested = true
    order.returnRequestedAt = now
    order.returnReason = reason

    await order.save()

    return res.json({ order })
  } catch (error) {
    return next(error)
  }
}

export async function addOrderItemReview(req, res, next) {
  try {
    const { id, itemId } = req.params
    const { rating, comment } = req.body || {}

    if (typeof rating !== 'number' || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' })
    }

    const order = await Order.findById(id).populate('items.product').populate('user', 'name email')
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (String(order.user.id) !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to review this order' })
    }

    if (!['delivered', 'completed', 'returned', 'refunded'].includes(order.status)) {
      return res.status(400).json({ message: 'You can review items only after delivery' })
    }

    const item = order.items.id(itemId)
    if (!item) {
      return res.status(404).json({ message: 'Order item not found' })
    }

    if (item.review && item.review.rating) {
      return res.status(400).json({ message: 'This item has already been reviewed' })
    }

    item.review = {
      rating,
      comment: typeof comment === 'string' ? comment : '',
      createdAt: new Date(),
    }

    await order.save()

    return res.json({ order })
  } catch (error) {
    return next(error)
  }
}

export async function approveCancelOrder(req, res, next) {
  try {
    const { id } = req.params

    const order = await Order.findById(id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (!order.cancelRequested || order.cancelledAt) {
      return res.status(400).json({ message: 'No pending cancellation request' })
    }

    const now = new Date()
    order.status = 'cancelled'
    order.cancelledAt = now
    order.cancelRequested = false

    await order.save()

    return res.json({ order })
  } catch (error) {
    return next(error)
  }
}

export async function approveReturnOrder(req, res, next) {
  try {
    const { id } = req.params

    const order = await Order.findById(id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (!order.returnRequested || order.returnedAt) {
      return res.status(400).json({ message: 'No pending return request' })
    }

    const now = new Date()
    order.status = 'returned'
    order.returnApprovedAt = now
    order.returnedAt = now
    order.returnRequested = false

    await order.save()

    return res.json({ order })
  } catch (error) {
    return next(error)
  }
}

export async function approveRefundOrder(req, res, next) {
  try {
    const { id } = req.params

    const order = await Order.findById(id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (order.status !== 'returned' && order.status !== 'cancelled') {
      return res.status(400).json({ message: 'Refund can be applied only to returned or cancelled orders' })
    }

    if (order.refundedAt) {
      return res.status(400).json({ message: 'Order is already refunded' })
    }

    const now = new Date()
    order.status = 'refunded'
    order.refundedAt = now

    await order.save()

    return res.json({ order })
  } catch (error) {
    return next(error)
  }
}
