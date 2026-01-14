import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useOrders } from '../context/OrdersContext.jsx'
import { markOrderReceived, payForOrder, requestCancelOrder, requestReturn } from '../services/orderApi.js'

const TABS = [
  { id: 'toPay', label: 'To Pay' },
  { id: 'toShip', label: 'To Ship' },
  { id: 'toReceive', label: 'To Receive' },
  { id: 'toReview', label: 'To Review' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
]

function groupOrdersByTab(orders) {
  const result = {
    toPay: [],
    toShip: [],
    toReceive: [],
    toReview: [],
    completed: [],
    cancelled: [],
  }

  for (const order of orders) {
    const status = order.status
    const hasUnreviewedItem = (order.items ?? []).some((item) => !item.review || !item.review.rating)

    if (status === 'pending_payment') {
      result.toPay.push(order)
    } else if (status === 'paid' || status === 'processing') {
      result.toShip.push(order)
    } else if (status === 'shipped') {
      result.toReceive.push(order)
    } else if ((status === 'delivered' || status === 'completed') && hasUnreviewedItem) {
      result.toReview.push(order)
    } else if (status === 'completed') {
      result.completed.push(order)
    } else if (status === 'cancelled' || status === 'returned' || status === 'refunded') {
      result.cancelled.push(order)
    }
  }

  return result
}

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

function statusBadgeClasses(status) {
  if (status === 'pending_payment') return 'bg-amber-500/10 text-amber-300 border-amber-400/40'
  if (status === 'paid' || status === 'processing') return 'bg-sky-500/10 text-sky-300 border-sky-400/40'
  if (status === 'shipped') return 'bg-indigo-500/10 text-indigo-300 border-indigo-400/40'
  if (status === 'delivered') return 'bg-emerald-500/10 text-emerald-300 border-emerald-400/40'
  if (status === 'completed') return 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50'
  if (status === 'cancelled' || status === 'returned' || status === 'refunded')
    return 'bg-rose-500/10 text-rose-200 border-rose-400/40'
  return 'bg-slate-500/10 text-slate-200 border-slate-400/40'
}

function MyOrdersPage() {
  const navigate = useNavigate()
  const { orders, loading, refreshOrders, upsertOrder } = useOrders()
  const [activeTab, setActiveTab] = useState('toPay')
  const [submittingId, setSubmittingId] = useState(null)

  const grouped = useMemo(() => groupOrdersByTab(orders), [orders])
  const currentOrders = grouped[activeTab] ?? []

  const handleViewDetails = (orderId) => {
    navigate(`/account/orders/${orderId}`)
  }

  const handlePayNow = async (order) => {
    try {
      setSubmittingId(order._id)
      const updated = await payForOrder(order._id, { provider: 'manual' })
      upsertOrder(updated.order ?? updated)
      toast.success('Payment recorded')
    } catch (error) {
      toast.error(error?.message || 'Failed to process payment')
    } finally {
      setSubmittingId(null)
    }
  }

  const handleCancel = async (order) => {
    try {
      setSubmittingId(order._id)
      const updated = await requestCancelOrder(order._id, { reason: 'User cancelled from account' })
      upsertOrder(updated.order ?? updated)
      toast.success('Cancellation request sent')
    } catch (error) {
      toast.error(error?.message || 'Failed to request cancellation')
    } finally {
      setSubmittingId(null)
    }
  }

  const handleMarkReceived = async (order) => {
    try {
      setSubmittingId(order._id)
      const updated = await markOrderReceived(order._id)
      upsertOrder(updated.order ?? updated)
      toast.success('Order marked as received')
    } catch (error) {
      toast.error(error?.message || 'Failed to mark as received')
    } finally {
      setSubmittingId(null)
    }
  }

  const handleRequestReturn = async (order) => {
    try {
      setSubmittingId(order._id)
      const updated = await requestReturn(order._id, { reason: 'Requesting return from account' })
      upsertOrder(updated.order ?? updated)
      toast.success('Return request sent')
    } catch (error) {
      toast.error(error?.message || 'Failed to request return')
    } finally {
      setSubmittingId(null)
    }
  }

  const renderActions = (order) => {
    const status = order.status

    const buttons = []

    if (status === 'pending_payment') {
      buttons.push(
        <button
          key="pay"
          type="button"
          disabled={submittingId === order._id}
          onClick={() => handlePayNow(order)}
          className="rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400 px-3 py-1.5 text-[11px] font-semibold text-white shadow-soft-xl hover:brightness-110 disabled:opacity-60"
        >
          {submittingId === order._id ? 'Processing...' : 'Pay now'}
        </button>,
      )
      buttons.push(
        <button
          key="cancel"
          type="button"
          disabled={submittingId === order._id}
          onClick={() => handleCancel(order)}
          className="rounded-full border border-white/15 bg-slate-950/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-rose-400/70 hover:text-rose-100 disabled:opacity-60"
        >
          Cancel order
        </button>,
      )
    } else if (status === 'paid' || status === 'processing') {
      buttons.push(
        <button
          key="track"
          type="button"
          onClick={() => handleViewDetails(order._id)}
          className="rounded-full border border-white/15 bg-slate-950/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-sky-400/70 hover:text-sky-100"
        >
          Track order
        </button>,
      )
      buttons.push(
        <button
          key="cancel"
          type="button"
          disabled={submittingId === order._id}
          onClick={() => handleCancel(order)}
          className="rounded-full border border-white/15 bg-slate-950/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-rose-400/70 hover:text-rose-100 disabled:opacity-60"
        >
          Request cancel
        </button>,
      )
    } else if (status === 'shipped') {
      buttons.push(
        <button
          key="track"
          type="button"
          onClick={() => handleViewDetails(order._id)}
          className="rounded-full border border-white/15 bg-slate-950/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-sky-400/70 hover:text-sky-100"
        >
          Track shipment
        </button>,
      )
      buttons.push(
        <button
          key="received"
          type="button"
          disabled={submittingId === order._id}
          onClick={() => handleMarkReceived(order)}
          className="rounded-full bg-emerald-500/90 px-3 py-1.5 text-[11px] font-semibold text-white shadow-soft-xl hover:brightness-110 disabled:opacity-60"
        >
          {submittingId === order._id ? 'Updating...' : 'Mark received'}
        </button>,
      )
    } else if (status === 'delivered' || status === 'completed') {
      const hasUnreviewedItem = (order.items ?? []).some((item) => !item.review || !item.review.rating)
      buttons.push(
        <button
          key="details"
          type="button"
          onClick={() => handleViewDetails(order._id)}
          className="rounded-full border border-white/15 bg-slate-950/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-sky-400/70 hover:text-sky-100"
        >
          View details
        </button>,
      )
      if (status === 'delivered') {
        buttons.push(
          <button
            key="return"
            type="button"
            disabled={submittingId === order._id}
            onClick={() => handleRequestReturn(order)}
            className="rounded-full border border-white/15 bg-slate-950/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-rose-400/70 hover:text-rose-100 disabled:opacity-60"
          >
            Request return
          </button>,
        )
      }
      if (hasUnreviewedItem) {
        buttons.push(
          <button
            key="review"
            type="button"
            onClick={() => handleViewDetails(order._id)}
            className="rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400 px-3 py-1.5 text-[11px] font-semibold text-white shadow-soft-xl hover:brightness-110"
          >
            Review products
          </button>,
        )
      }
    } else {
      buttons.push(
        <button
          key="details"
          type="button"
          onClick={() => handleViewDetails(order._id)}
          className="rounded-full border border-white/15 bg-slate-950/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-sky-400/70 hover:text-sky-100"
        >
          View details
        </button>,
      )
    }

    return <div className="flex flex-wrap gap-2">{buttons}</div>
  }

  const renderOrderCard = (order) => {
    const firstItem = order.items?.[0]
    const product = firstItem?.product
    const createdAt = order.createdAt ? new Date(order.createdAt) : null

    return (
      <article
        key={order._id}
        className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-slate-950/80 p-4 text-xs shadow-soft-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-slate-800">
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
            <div className="space-y-0.5">
              <p className="text-[11px] font-medium text-slate-100">
                {product?.name || '3D print order'}
              </p>
              <p className="text-[10px] text-slate-400">
                {order.items?.length || 0} item{(order.items?.length || 0) === 1 ? '' : 's'} •
                <span className="ml-1 font-semibold text-emerald-300">
                  Rs {Number(order.total ?? 0).toFixed(2)}
                </span>
              </p>
              {createdAt && (
                <p className="text-[10px] text-slate-500">
                  Placed on {createdAt.toLocaleDateString()} at {createdAt.toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>
          <div
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-medium ${statusBadgeClasses(order.status)}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current/80" />
            <span>{formatStatus(order.status)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1 text-[10px] text-slate-400">
          <div className="flex flex-col gap-0.5">
            <span className="font-medium text-slate-300">Order ID</span>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(order._id)}
              className="max-w-[180px] truncate text-[10px] text-slate-400 hover:text-sky-300"
            >
              {order._id}
            </button>
          </div>
          {renderActions(order)}
        </div>
      </article>
    )
  }

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-6 lg:px-6 lg:pt-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-slate-400">
              Account
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
              My orders
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Track payments, shipping and history of all your collectible 3D print orders.
            </p>
          </div>
          <button
            type="button"
            onClick={refreshOrders}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-slate-950/80 px-4 py-2 text-[11px] font-medium text-slate-200 hover:border-sky-400/70 hover:text-sky-100 disabled:opacity-60"
          >
            {loading ? 'Refreshing…' : 'Refresh orders'}
          </button>
        </header>

        <div className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-slate-950/70 p-1 text-[11px]">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-3 py-1.5 font-medium transition-colors duration-200 ${
                activeTab === tab.id
                  ? 'bg-rose-500 text-white shadow-md shadow-rose-500/40'
                  : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading && orders.length === 0 ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-20 animate-pulse rounded-3xl border border-slate-800/80 bg-slate-900/80"
              />
            ))}
          </div>
        ) : currentOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-700/80 bg-slate-950/80 p-6 text-sm text-slate-400">
            No orders in this section yet. Once you checkout, your orders will appear here with
            live status updates.
          </div>
        ) : (
          <div className="space-y-3">{currentOrders.map((order) => renderOrderCard(order))}</div>
        )}
      </motion.div>
    </section>
  )
}

export default MyOrdersPage
