import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useOrders } from '../context/OrdersContext.jsx'
import { addOrderItemReview, getOrderById, markOrderReceived, requestReturn } from '../services/orderApi.js'

function formatStatus(status) {
  switch (status) {
    case 'pending_payment':
      return 'Pending payment'
    case 'paid':
      return 'Paid'
    case 'processing':
      return 'Processing'
    case 'shipped':
      return 'Shipped'
    case 'delivered':
      return 'Delivered'
    case 'completed':
      return 'Completed'
    case 'cancelled':
      return 'Cancelled'
    case 'returned':
      return 'Returned'
    case 'refunded':
      return 'Refunded'
    default:
      return status
  }
}

function OrderDetailsPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { orders, upsertOrder } = useOrders()
  const [order, setOrder] = useState(() => orders.find((o) => o._id === orderId))
  const [loading, setLoading] = useState(!order)
  const [error, setError] = useState('')
  const [submittingReviewId, setSubmittingReviewId] = useState(null)
  const [reviewDrafts, setReviewDrafts] = useState({})
  const [submittingAction, setSubmittingAction] = useState(false)

  useEffect(() => {
    if (!order) return
    upsertOrder(order)
  }, [order, upsertOrder])

  useEffect(() => {
    if (order) return

    let isMounted = true

    async function load() {
      try {
        setLoading(true)
        setError('')
        const data = await getOrderById(orderId)
        if (isMounted && data?.order) {
          setOrder(data.order)
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load order')
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [order, orderId])

  const handleReviewChange = (itemId, field, value) => {
    setReviewDrafts((prev) => ({
      ...prev,
      [itemId]: {
        ...(prev[itemId] || {}),
        [field]: value,
      },
    }))
  }

  const handleSubmitReview = async (item) => {
    const draft = reviewDrafts[item._id] || {}
    const rating = Number(draft.rating)
    const comment = draft.comment || ''

    if (!rating || rating < 1 || rating > 5) {
      toast.error('Please select a rating between 1 and 5')
      return
    }

    try {
      setSubmittingReviewId(item._id)
      const updated = await addOrderItemReview(order._id, item._id, { rating, comment })
      const nextOrder = updated.order ?? updated
      setOrder(nextOrder)
      upsertOrder(nextOrder)
      toast.success('Review submitted')
    } catch (err) {
      toast.error(err?.message || 'Failed to submit review')
    } finally {
      setSubmittingReviewId(null)
    }
  }

  const handleMarkReceived = async () => {
    try {
      setSubmittingAction(true)
      const updated = await markOrderReceived(order._id)
      const nextOrder = updated.order ?? updated
      setOrder(nextOrder)
      upsertOrder(nextOrder)
      toast.success('Order marked as received')
    } catch (err) {
      toast.error(err?.message || 'Failed to mark as received')
    } finally {
      setSubmittingAction(false)
    }
  }

  const handleRequestReturn = async () => {
    const reason = window.prompt('Why are you requesting a return/refund?')
    if (!reason) return

    try {
      setSubmittingAction(true)
      const updated = await requestReturn(order._id, { reason })
      const nextOrder = updated.order ?? updated
      setOrder(nextOrder)
      upsertOrder(nextOrder)
      toast.success('Return request sent')
    } catch (err) {
      toast.error(err?.message || 'Failed to request return')
    } finally {
      setSubmittingAction(false)
    }
  }

  const status = order?.status
  const createdAt = order?.createdAt ? new Date(order.createdAt) : null
  const shipping = order?.shipping
  const shippingAddress = order?.shippingAddress

  const canReview = status === 'delivered' || status === 'completed' || status === 'returned' || status === 'refunded'
  const canMarkReceived = status === 'shipped' || status === 'delivered'

  return (
    <section className="mx-auto max-w-4xl px-4 pb-16 pt-6 lg:px-6 lg:pt-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 text-[11px] font-medium text-slate-400 hover:text-sky-300"
        >
          ← Back to orders
        </button>

        {loading && !order ? (
          <div className="space-y-3">
            <div className="h-20 animate-pulse rounded-3xl border border-slate-800/80 bg-slate-900/80" />
            <div className="h-40 animate-pulse rounded-3xl border border-slate-800/80 bg-slate-900/80" />
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-100">
            {error}
          </div>
        ) : !order ? (
          <div className="rounded-3xl border border-slate-700/80 bg-slate-950/80 p-6 text-sm text-slate-400">
            Order not found.
          </div>
        ) : (
          <div className="space-y-4">
            <header className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-slate-950/85 p-4 text-xs shadow-soft-xl sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-slate-400">
                  Order
                </p>
                <h1 className="mt-1 font-display text-lg font-semibold tracking-tight text-slate-50">
                  Order #{order._id}
                </h1>
                {createdAt && (
                  <p className="mt-1 text-[11px] text-slate-400">
                    Placed on {createdAt.toLocaleDateString()} at {createdAt.toLocaleTimeString()}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-start gap-2 sm:items-end">
                <div className="inline-flex items-center gap-1 rounded-full border border-slate-700/70 bg-slate-900/80 px-3 py-1 text-[10px] font-medium text-slate-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>{formatStatus(status)}</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Total{' '}
                  <span className="font-semibold text-emerald-300">
                    Rs {Number(order.total ?? 0).toFixed(2)}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {canMarkReceived && (
                    <button
                      type="button"
                      disabled={submittingAction}
                      onClick={handleMarkReceived}
                      className="rounded-full bg-emerald-500/90 px-3 py-1.5 text-[11px] font-semibold text-white shadow-soft-xl hover:brightness-110 disabled:opacity-60"
                    >
                      {submittingAction ? 'Updating…' : 'Mark received'}
                    </button>
                  )}
                  {status === 'delivered' && !order.returnRequested && (
                    <button
                      type="button"
                      disabled={submittingAction}
                      onClick={handleRequestReturn}
                      className="rounded-full border border-white/15 bg-slate-950/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-rose-400/70 hover:text-rose-100 disabled:opacity-60"
                    >
                      Request return / refund
                    </button>
                  )}
                </div>
              </div>
            </header>

            <div className="grid gap-4 md:grid-cols-[2fr_1.2fr]">
              <section className="space-y-3 rounded-3xl border border-white/10 bg-slate-950/85 p-4 text-xs shadow-soft-xl">
                <h2 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Items
                </h2>
                {order.items?.map((item) => {
                  const product = item.product
                  const review = item.review
                  const draft = reviewDrafts[item._id] || {}
                  const alreadyReviewed = !!review?.rating

                  return (
                    <div
                      key={item._id}
                      className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-slate-900/80 p-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-slate-800">
                          {product?.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name || 'Product'}
                              className="h-full w-full object-cover object-center"
                              loading="lazy"
                              onError={(e) => {
                                e.target.style.display = 'none'
                                e.target.nextElementSibling?.classList.remove('hidden')
                              }}
                            />
                          ) : null}
                          <div
                            className={`h-full w-full bg-[radial-gradient(circle_at_0%_0%,#f97316_0,transparent_55%),radial-gradient(circle_at_100%_100%,#a855f7_0,transparent_55%)] ${
                              product?.imageUrl ? 'absolute inset-0 hidden' : ''
                            }`}
                          />
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="text-[11px] font-medium text-slate-100">
                            {product?.name || '3D print'}
                          </p>
                          {product?.category && (
                            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                              {product.category}
                            </p>
                          )}
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] text-slate-400">
                              Quantity: <span className="font-medium text-slate-200">{item.quantity ?? 1}</span>
                            </p>
                            <p className="text-[10px] text-slate-400">
                              <span className="text-slate-300">Rs {Number(item.price ?? 0).toFixed(2)}</span> each
                            </p>
                          </div>
                          <p className="text-[11px] font-semibold text-emerald-300">
                            Subtotal: Rs {((item.price ?? 0) * (item.quantity ?? 1)).toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {alreadyReviewed ? (
                        <div className="mt-1 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-2 text-[10px] text-emerald-100">
                          <p className="font-medium">Your review</p>
                          <p className="mt-0.5">
                            {'★'.repeat(review.rating)}{' '}
                            {'☆'.repeat(5 - review.rating)}
                          </p>
                          {review.comment && <p className="mt-0.5 text-[10px]">{review.comment}</p>}
                        </div>
                      ) : canReview ? (
                        <div className="mt-1 space-y-1 rounded-2xl border border-white/10 bg-slate-900/80 p-2 text-[10px] text-slate-200">
                          <p className="font-medium text-slate-100">Leave a review</p>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-400">Rating:</span>
                            <select
                              value={draft.rating || ''}
                              onChange={(event) =>
                                handleReviewChange(item._id, 'rating', event.target.value)
                              }
                              className="rounded-lg border border-white/10 bg-slate-950/80 px-2 py-1 text-[10px] text-slate-100 focus:border-rose-500/70 focus:outline-none"
                            >
                              <option value="">Select</option>
                              {[1, 2, 3, 4, 5].map((value) => (
                                <option key={value} value={value}>
                                  {value} star{value === 1 ? '' : 's'}
                                </option>
                              ))}
                            </select>
                          </div>
                          <textarea
                            rows={2}
                            value={draft.comment || ''}
                            onChange={(event) =>
                              handleReviewChange(item._id, 'comment', event.target.value)
                            }
                            placeholder="What did you love or notice about this print?"
                            className="mt-1 w-full resize-none rounded-lg border border-white/10 bg-slate-950/80 px-2 py-1 text-[10px] text-slate-100 placeholder:text-slate-500 focus:border-rose-500/70 focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={submittingReviewId === item._id}
                            onClick={() => handleSubmitReview(item)}
                            className="mt-1 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400 px-3 py-1.5 text-[10px] font-semibold text-white shadow-soft-xl hover:brightness-110 disabled:opacity-60"
                          >
                            {submittingReviewId === item._id ? 'Submitting…' : 'Submit review'}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </section>

              <aside className="space-y-3">
                <section className="rounded-3xl border border-white/10 bg-slate-950/85 p-4 text-xs shadow-soft-xl">
                  <h2 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                    Shipping
                  </h2>
                  {shippingAddress ? (
                    <div className="space-y-0.5 text-[11px] text-slate-200">
                      {shippingAddress.fullName && <p>{shippingAddress.fullName}</p>}
                      {shippingAddress.phone && <p>{shippingAddress.phone}</p>}
                      {shippingAddress.addressLine1 && <p>{shippingAddress.addressLine1}</p>}
                      {shippingAddress.addressLine2 && <p>{shippingAddress.addressLine2}</p>}
                      {(shippingAddress.city || shippingAddress.state || shippingAddress.postalCode) && (
                        <p>
                          {[shippingAddress.city, shippingAddress.state, shippingAddress.postalCode]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      )}
                      {shippingAddress.country && <p>{shippingAddress.country}</p>}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400">No shipping address stored for this order.</p>
                  )}
                </section>

                <section className="rounded-3xl border border-white/10 bg-slate-950/85 p-4 text-xs shadow-soft-xl">
                  <h2 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                    Tracking
                  </h2>
                  {shipping?.trackingUrl || shipping?.trackingNumber ? (
                    <div className="space-y-1 text-[11px] text-slate-200">
                      {shipping.trackingNumber && (
                        <p>
                          Tracking ID:
                          <span className="ml-1 font-mono text-[11px] text-slate-100">
                            {shipping.trackingNumber}
                          </span>
                        </p>
                      )}
                      {shipping.trackingUrl && (
                        <a
                          href={shipping.trackingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center text-[11px] font-medium text-sky-300 hover:text-sky-200"
                        >
                          Open live tracking
                        </a>
                      )}
                      {shipping.shippedAt && (
                        <p className="text-[10px] text-slate-400">
                          Shipped on {new Date(shipping.shippedAt).toLocaleDateString()}
                        </p>
                      )}
                      {shipping.deliveredAt && (
                        <p className="text-[10px] text-slate-400">
                          Delivered on {new Date(shipping.deliveredAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400">
                      Tracking details will appear here once your order has shipped.
                    </p>
                  )}
                </section>
              </aside>
            </div>
          </div>
        )}
      </motion.div>
    </section>
  )
}

export default OrderDetailsPage
