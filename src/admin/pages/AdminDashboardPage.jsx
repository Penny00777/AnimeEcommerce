import { useEffect, useState } from 'react'
import { listAllOrders } from '../../services/orderApi.js'
import { listUsers } from '../../services/adminUserApi.js'
import { listProductsAdmin } from '../../services/adminProductApi.js'

function summarizeOrders(orders) {
  const statusCounts = {}
  let revenue = 0
  const byDay = {}

  for (const order of orders) {
    const status = order.status || 'unknown'
    statusCounts[status] = (statusCounts[status] || 0) + 1

    const created = order.createdAt ? new Date(order.createdAt) : null
    if (created) {
      const dayKey = created.toISOString().slice(0, 10)
      byDay[dayKey] = (byDay[dayKey] || 0) + order.total
    }

    if (
      ['paid', 'processing', 'shipped', 'delivered', 'completed', 'refunded'].includes(status) &&
      typeof order.total === 'number'
    ) {
      revenue += order.total
    }
  }

  const trend = Object.entries(byDay)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .slice(-7)

  return { statusCounts, revenue, trend }
}

function AdminDashboardPage() {
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        setLoading(true)
        setError('')
        const [ordersData, usersData, productsData] = await Promise.all([
          listAllOrders(),
          listUsers(),
          listProductsAdmin({ page: 1, limit: 1 }),
        ])

        if (!isMounted) return

        const orders = ordersData.orders || []
        const users = usersData.users || []
        const totalProducts = typeof productsData.total === 'number' ? productsData.total : 0
        const { statusCounts, revenue, trend } = summarizeOrders(orders)

        setMetrics({
          totalOrders: orders.length,
          totalUsers: users.length,
          totalProducts,
          revenue,
          statusCounts,
          trend,
        })
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load dashboard metrics')
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [])

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-100">
        {error}
      </div>
    )
  }

  if (!metrics) return null

  const { totalOrders, totalUsers, totalProducts, revenue, statusCounts, trend } = metrics

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-sm">
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Total revenue</p>
          <p className="mt-2 text-xl font-semibold text-emerald-400">
            ${revenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-sm">
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Orders</p>
          <p className="mt-2 text-xl font-semibold text-slate-50">{totalOrders}</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-sm">
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Products</p>
          <p className="mt-2 text-xl font-semibold text-slate-50">{totalProducts}</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-sm">
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Users</p>
          <p className="mt-2 text-xl font-semibold text-slate-50">{totalUsers}</p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-sm">
          <p className="mb-3 text-xs font-medium text-slate-300">Revenue last 7 days</p>
          <div className="flex items-end gap-2">
            {trend.length === 0 && (
              <p className="text-xs text-slate-500">No recent orders yet.</p>
            )}
            {trend.map(([day, value]) => {
              const height = Math.max(8, Math.min(72, (value / revenue || 0) * 72))
              return (
                <div key={day} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-full bg-gradient-to-t from-rose-500 via-fuchsia-500 to-sky-400"
                    style={{ height: `${height}px` }}
                  />
                  <span className="text-[10px] text-slate-400">
                    {day.slice(5)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-sm">
          <p className="mb-3 text-xs font-medium text-slate-300">Orders by status</p>
          <div className="space-y-1.5 text-xs">
            {Object.entries(statusCounts)
              .sort(([, a], [, b]) => b - a)
              .map(([status, count]) => (
                <div key={status} className="flex items-center justify-between gap-2">
                  <span className="capitalize text-slate-300">{status.replace(/_/g, ' ')}</span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-100">
                    {count}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default AdminDashboardPage
