import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useCart } from '../../context/CartContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

function CartDrawer({ isOpen, onClose }) {
  const { items, updateItem, removeItem, subtotal, loading } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [updatingId, setUpdatingId] = useState(null)

  const handleQuantityChange = async (id, delta) => {
    const item = items.find((entry) => entry.id === id)
    if (!item) return

    const nextQuantity = (item.quantity ?? 1) + delta
    try {
      setUpdatingId(id)
      await updateItem(id, nextQuantity)
    } catch (error) {
      toast.error(error?.message || 'Failed to update cart')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleRemove = async (id) => {
    try {
      setUpdatingId(id)
      await removeItem(id)
    } catch (error) {
      toast.error(error?.message || 'Failed to update cart')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleViewCart = () => {
    if (!user) {
      toast.error('Please log in to view your cart')
      onClose?.()
      return
    }
    onClose?.()
    navigate('/cart')
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cart-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[55] flex justify-end bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="flex h-full w-full max-w-sm flex-col border-l border-white/10 bg-slate-950/95 text-slate-100 shadow-soft-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3">
              <h2 className="font-display text-sm font-semibold tracking-tight">Cart</h2>
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-medium text-slate-400 hover:text-rose-300"
              >
                Close
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
              {items.length === 0 ? (
                <p className="mt-6 text-xs text-slate-400">
                  Your cart is empty. Browse the collections and add your first 3D print.
                </p>
              ) : (
                items.map((item) => {
                  const hasImage = item.imageUrl && item.imageUrl.trim()
                  return (
                    <div
                      key={item.id}
                      className="flex gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-3 text-xs"
                    >
                      <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-slate-800">
                        {hasImage ? (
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
                            hasImage ? 'absolute inset-0 hidden' : ''
                          }`}
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-medium text-slate-100">
                            {item.name ?? '3D print'}
                          </p>
                          {item.category && (
                            <p className="text-[10px] text-slate-400">{item.category}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemove(item.id)}
                          className="text-[10px] text-slate-500 hover:text-rose-400"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-300">
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-slate-900/80">
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(item.id, -1)}
                            className="px-2 py-1 text-slate-300 hover:text-rose-300 disabled:opacity-60"
                            disabled={updatingId === item.id || loading}
                          >
                            -
                          </button>
                          <span className="px-1.5 text-[11px] font-medium">
                            {item.quantity ?? 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(item.id, 1)}
                            className="px-2 py-1 text-slate-300 hover:text-emerald-300 disabled:opacity-60"
                            disabled={updatingId === item.id || loading}
                          >
                            +
                          </button>
                        </div>
                        <span className="font-semibold text-emerald-300">
                          Rs {((item.price ?? 0) * (item.quantity ?? 1)).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  )
                })
              )}
            </div>

            <div className="border-t border-white/10 px-4 py-3 text-xs">
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span>Subtotal</span>
                <span className="text-sm font-semibold text-emerald-300">
                  Rs {subtotal.toFixed(2)}
                </span>
              </div>
              <button
                type="button"
                className="mt-3 flex w-full items-center justify-center rounded-full bg-rose-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 disabled:opacity-60"
                disabled={items.length === 0 || loading}
                onClick={handleViewCart}
              >
                View cart &amp; checkout
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default CartDrawer
