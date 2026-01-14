import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
  adminUpdateOrderStatus,
  approveCancelOrderAdmin,
  approveRefundOrderAdmin,
  approveReturnOrderAdmin,
  listAllOrders,
} from '../../services/orderApi.js'
import StatusBadge from '../components/StatusBadge.jsx'

const STATUS_OPTIONS = [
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

function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    status: 'all',
    query: '',
    from: '',
    to: '',
  })
  const [updatingId, setUpdatingId] = useState('')

  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        setLoading(true)
        setError('')
        const data = await listAllOrders()
        if (!isMounted) return
        setOrders(data.orders || [])
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load orders')
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [])

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (filters.status !== 'all' && order.status !== filters.status) return false

      if (filters.query) {
        const query = filters.query.toLowerCase()
        const userName = order.user?.name?.toLowerCase() || ''
        const userEmail = order.user?.email?.toLowerCase() || ''
        const id = String(order._id || '').toLowerCase()
        if (!userName.includes(query) && !userEmail.includes(query) && !id.includes(query)) {
          return false
        }
      }

      const created = order.createdAt ? new Date(order.createdAt) : null
      if (created && filters.from) {
        const fromDate = new Date(filters.from)
        if (created < fromDate) return false
      }
      if (created && filters.to) {
        const toDate = new Date(filters.to)
        if (created > toDate) return false
      }

      return true
    })
  }, [orders, filters])

  const handleStatusChange = async (order, status) => {
    if (!status || status === order.status) return
    try {
      setUpdatingId(order._id)
      await adminUpdateOrderStatus(order._id, { status })
      toast.success('Order status updated')
      setOrders((prev) =>
        prev.map((item) => (item._id === order._id ? { ...item, status } : item)),
      )
    } catch (err) {
      toast.error(err.message || 'Failed to update status')
    } finally {
      setUpdatingId('')
    }
  }

  const handleAction = async (order, action) => {
    try {
      setUpdatingId(order._id)
      if (action === 'approve-cancel') {
        await approveCancelOrderAdmin(order._id)
        toast.success('Cancel request approved')
      } else if (action === 'approve-return') {
        await approveReturnOrderAdmin(order._id)
        toast.success('Return request approved')
      } else if (action === 'approve-refund') {
        await approveRefundOrderAdmin(order._id)
        toast.success('Refund approved')
      }
    } catch (err) {
      toast.error(err.message || 'Failed to perform action')
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <div className="space-y-4">
      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-xs">
        <input
          placeholder="Search by customer or order ID..."
          value={filters.query}
          onChange={(event) =>
            setFilters((prev) => ({ ...prev, query: event.target.value }))
          }
          className="w-full flex-1 rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500 sm:max-w-xs"
        />
        <select
          value={filters.status}
          onChange={(event) =>
            setFilters((prev) => ({ ...prev, status: event.target.value }))
          }
          className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
        >
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={filters.from}
          onChange={(event) =>
            setFilters((prev) => ({ ...prev, from: event.target.value }))
          }
          className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
        />
        <input
          type="date"
          value={filters.to}
          onChange={(event) =>
            setFilters((prev) => ({ ...prev, to: event.target.value }))
          }
          className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] uppercase tracking-[0.16em] text-slate-400">
              <tr>
                <th className="px-3 py-2">Order</th>
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">Total</th>
                <th className="px-3 py-2">Items</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Created</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-xs text-slate-400">
                    Loading orders...
                  </td>
                </tr>
              )}
              {!loading && error && (
                <tr>
                  <td colSpan={7} className="px-3 py-4 text-center text-xs text-rose-200">
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-4 text-center text-xs text-slate-400">
                    No orders found.
                  </td>
                </tr>
              )}
              {!loading && !error &&
                filteredOrders.map((order) => (
                  <tr key={order._id} className="border-t border-slate-800/80 hover:bg-slate-900/60">
                    <td className="px-3 py-2 text-xs text-slate-300">
                      <div className="font-mono text-[11px] text-slate-400">
                        {String(order._id).slice(-8)}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-200">
                      <div>{order.user?.name || 'Unknown'}</div>
                      <div className="text-[10px] text-slate-400">{order.user?.email}</div>
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-100">
                      ${order.total?.toFixed ? order.total.toFixed(2) : order.total}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-200">{order.items?.length || 0}</td>
                    <td className="px-3 py-2 text-xs">
                      <StatusBadge value={order.status} />
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-400">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleString()
                        : '-'}
                    </td>
                    <td className="px-3 py-2 text-right text-xs">
                      <select
                        defaultValue=""
                        disabled={updatingId === order._id}
                        onChange={(event) =>
                          handleStatusChange(order, event.target.value)
                        }
                        className="mr-2 rounded-full border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-100 outline-none disabled:opacity-50"
                      >
                        <option value="">Change status</option>
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                      <div className="mt-1 flex flex-wrap justify-end gap-1 text-[10px]">
                        <button
                          type="button"
                          disabled={updatingId === order._id}
                          onClick={() => handleAction(order, 'approve-cancel')}
                          className="rounded-full border border-amber-500/60 px-2 py-0.5 text-amber-200 hover:bg-amber-500/10 disabled:opacity-50"
                        >
                          Approve cancel
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === order._id}
                          onClick={() => handleAction(order, 'approve-return')}
                          className="rounded-full border border-sky-500/60 px-2 py-0.5 text-sky-200 hover:bg-sky-500/10 disabled:opacity-50"
                        >
                          Approve return
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === order._id}
                          onClick={() => handleAction(order, 'approve-refund')}
                          className="rounded-full border border-violet-500/60 px-2 py-0.5 text-violet-200 hover:bg-violet-500/10 disabled:opacity-50"
                        >
                          Approve refund
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default AdminOrdersPage
