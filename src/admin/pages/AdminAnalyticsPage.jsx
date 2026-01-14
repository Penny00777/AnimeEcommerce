import { useEffect, useState } from 'react'
import { listAllOrders } from '../../services/orderApi.js'
import { listProductsAdmin } from '../../services/adminProductApi.js'

function buildCategoryBreakdown(products) {
  const counts = {}
  for (const product of products) {
    const key = product.category || 'uncategorized'
    counts[key] = (counts[key] || 0) + 1
  }
  return Object.entries(counts).sort(([, a], [, b]) => b - a)
}

function buildOrdersPerDay(orders) {
  const perDay = {}
  for (const order of orders) {
    const created = order.createdAt ? new Date(order.createdAt) : null
    if (!created) continue
    const key = created.toISOString().slice(0, 10)
    perDay[key] = (perDay[key] || 0) + 1
  }
  return Object.entries(perDay).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-14)
}

function AdminAnalyticsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        setLoading(true)
        setError('')
        const [ordersData, productsData] = await Promise.all([
          listAllOrders(),
          listProductsAdmin({ page: 1, limit: 100 }),
        ])

        if (!isMounted) return

        const orders = ordersData.orders || []
        const products = productsData.products || []
        const categories = buildCategoryBreakdown(products)
        const ordersPerDay = buildOrdersPerDay(orders)

        setData({ categories, ordersPerDay })
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load analytics')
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
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="h-40 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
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

  if (!data) return null

  const { categories, ordersPerDay } = data
  const maxCategory = Math.max(1, ...categories.map(([, value]) => value))
  const maxOrders = Math.max(1, ...ordersPerDay.map(([, value]) => value))

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-sm">
        <p className="mb-3 text-xs font-medium text-slate-300">Products by category</p>
        {categories.length === 0 ? (
          <p className="text-xs text-slate-500">No products found.</p>
        ) : (
          <div className="space-y-2 text-xs">
            {categories.map(([category, count]) => {
              const width = `${(count / maxCategory) * 100 || 5}%`
              return (
                <div key={category} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span className="capitalize">{category}</span>
                    <span className="text-slate-400">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400"
                      style={{ width }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-sm">
        <p className="mb-3 text-xs font-medium text-slate-300">Orders per day (last 14 days)</p>
        {ordersPerDay.length === 0 ? (
          <p className="text-xs text-slate-500">No recent orders.</p>
        ) : (
          <div className="flex items-end gap-2">
            {ordersPerDay.map(([day, count]) => {
              const height = Math.max(8, (count / maxOrders) * 72)
              return (
                <div key={day} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-full bg-gradient-to-t from-emerald-500 via-sky-500 to-slate-100"
                    style={{ height: `${height}px` }}
                  />
                  <span className="text-[10px] text-slate-400">{day.slice(5)}</span>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminAnalyticsPage
