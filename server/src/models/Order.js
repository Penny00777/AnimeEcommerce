import mongoose from 'mongoose'

const orderItemReviewSchema = new mongoose.Schema(
  {
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String, trim: true },
    createdAt: { type: Date },
  },
  { _id: false },
)

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    variant: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    review: { type: orderItemReviewSchema },
  },
  { _id: true },
)

const shippingAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, trim: true },
    phone: { type: String, trim: true },
    addressLine1: { type: String, trim: true },
    addressLine2: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    postalCode: { type: String, trim: true },
    country: { type: String, trim: true, default: 'Nepal' },
  },
  { _id: false },
)

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: [
        'pending_payment',
        'paid',
        'processing',
        'shipped',
        'delivered',
        'completed',
        'cancelled',
        'returned',
        'refunded',
      ],
      default: 'pending_payment',
    },
    paymentInfo: {
      provider: { type: String, default: '' },
      reference: { type: String, default: '' },
      raw: { type: Object },
      paidAt: { type: Date },
    },
    shippingAddress: { type: shippingAddressSchema },
    shipping: {
      carrier: { type: String, trim: true },
      trackingNumber: { type: String, trim: true },
      trackingUrl: { type: String, trim: true },
      shippedAt: { type: Date },
      deliveredAt: { type: Date },
    },
    cancelRequested: { type: Boolean, default: false },
    cancelRequestedAt: { type: Date },
    cancelledAt: { type: Date },
    cancelReason: { type: String, trim: true },
    returnRequested: { type: Boolean, default: false },
    returnRequestedAt: { type: Date },
    returnReason: { type: String, trim: true },
    returnApprovedAt: { type: Date },
    returnedAt: { type: Date },
    refundedAt: { type: Date },
  },
  { timestamps: true },
)

const Order = mongoose.model('Order', orderSchema)

export default Order
