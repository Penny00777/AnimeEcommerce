import { motion } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingCart } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

function CartPage() {
  const { items, subtotal, updateItem, removeItem, loading } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const shipping = items.length > 0 ? 5 : 0
  const total = subtotal + shipping

  const handleQuantityChange = async (id, delta) => {
    const item = items.find((entry) => entry.id === id)
    if (!item) return
    const nextQuantity = (item.quantity ?? 1) + delta
    await updateItem(id, nextQuantity)
  }

  const handleRemove = async (id) => {
    await removeItem(id)
  }

  const handleProceedToCheckout = () => {
    if (!user) {
      navigate('/')
      return
    }
    navigate('/checkout')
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
              Cart
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
              Your collectibles
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Review your 3D-printed figures, update quantities, and proceed to a secure checkout.
            </p>
          </div>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-700/80 bg-slate-950/80 p-10 text-center text-sm text-slate-300">
            <ShoppingCart className="mb-3 h-8 w-8 text-slate-500" />
            <p>Your cart is empty.</p>
            <p className="mt-1 text-xs text-slate-500">
              Explore the collections and add your first collectible 3D print.
            </p>
            <Link
              to="/category/anime"
              className="mt-4 inline-flex items-center justify-center rounded-full bg-rose-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600"
            >
              Browse anime figures
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1.7fr,1fr]">
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 rounded-3xl border border-white/10 bg-slate-950/85 p-4 text-xs shadow-soft-xl"
                >
                  <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-slate-800">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name || 'Product'}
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
                        item.imageUrl ? 'absolute inset-0 hidden' : ''
                      }`}
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-slate-50">
                          {item.name ?? '3D print'}
                        </p>
                        {item.category && (
                          <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                            {item.category}
                          </p>
                        )}
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-semibold text-emerald-300">
                          Rs {Number(item.price ?? 0).toFixed(2)}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          Subtotal
                          <span className="ml-1 font-semibold text-emerald-300">
                            Rs {((item.price ?? 0) * (item.quantity ?? 1)).toFixed(2)}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-[10px] text-slate-300">
                      <div className="inline-flex items-center rounded-full border border-white/15 bg-slate-900/80">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(item.id, -1)}
                          className="px-2 py-1 text-slate-300 hover:text-rose-300"
                          disabled={loading}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 text-[11px] font-medium">{item.quantity ?? 1}</span>
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(item.id, 1)}
                          className="px-2 py-1 text-slate-300 hover:text-emerald-300"
                          disabled={loading}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemove(item.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/80 px-3 py-1 text-[10px] font-medium text-slate-300 hover:border-rose-400/70 hover:text-rose-100"
                        disabled={loading}
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="space-y-3">
              <div className="rounded-3xl border border-white/10 bg-slate-950/85 p-4 text-xs text-slate-200 shadow-soft-xl">
                <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Order summary
                </h2>
                <div className="space-y-2 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span>Items subtotal</span>
                    <span className="font-semibold text-emerald-300">
                      Rs {subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Shipping</span>
                    <span className="font-semibold text-slate-100">
                      {shipping > 0 ? `Rs ${shipping.toFixed(2)}` : 'Free'}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[12px] font-semibold">
                    <span>Total</span>
                    <span className="text-emerald-300">
                      Rs {total.toFixed(2)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleProceedToCheckout}
                  disabled={items.length === 0 || loading}
                  className="mt-4 flex w-full items-center justify-center rounded-full bg-rose-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600 disabled:opacity-60"
                >
                  Proceed to checkout
                </button>
                <p className="mt-2 text-[10px] text-slate-500">
                  You’ll confirm your shipping address and payment method on the next step.
                </p>
              </div>
            </aside>
          </div>
        )}
      </motion.div>
    </section>
  )
}

export default CartPage
