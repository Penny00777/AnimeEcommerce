import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import { Heart, ShoppingCart, X } from 'lucide-react'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import toast from 'react-hot-toast'

function WishlistDrawer({ isOpen, onClose }) {
  const { products, removeFromWishlist, loading } = useWishlist()
  const { addItem } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleRemove = async (productId) => {
    try {
      await removeFromWishlist(productId)
      toast.success('Removed from wishlist')
    } catch (error) {
      toast.error(error?.message || 'Failed to remove from wishlist')
    }
  }

  const handleAddToCart = async (product) => {
    if (!user) {
      toast.error('Please log in to add items to cart')
      return
    }
    try {
      await addItem(product, 1)
      toast.success(`${product.name} added to cart`)
    } catch (error) {
      toast.error(error.message || 'Failed to add to cart')
    }
  }

  const handleViewProduct = (productId) => {
    onClose?.()
    navigate(`/product/${productId}`)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="wishlist-overlay"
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
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-400" />
                <h2 className="font-display text-sm font-semibold tracking-tight">Wishlist</h2>
                {products.length > 0 && (
                  <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                    {products.length}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-medium text-slate-400 hover:text-rose-300"
              >
                Close
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
              {loading ? (
                <div className="mt-6 text-xs text-slate-400">Loading wishlist...</div>
              ) : products.length === 0 ? (
                <div className="mt-6 text-center">
                  <Heart className="mx-auto mb-3 h-12 w-12 text-slate-700" />
                  <p className="text-xs text-slate-400">Your wishlist is empty.</p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Start adding items you love to your wishlist!
                  </p>
                </div>
              ) : (
                products.map((product) => {
                  const productId = product._id || product.id
                  const hasImage = product.imageUrl

                  return (
                    <div
                      key={productId}
                      className="group relative flex gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-3 text-xs transition-colors hover:border-rose-500/30"
                    >
                      {/* Product Image */}
                      <button
                        type="button"
                        onClick={() => handleViewProduct(productId)}
                        className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-slate-800"
                      >
                        {hasImage ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-full w-full object-cover object-center"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center from-slate-700 to-slate-800">
                            <div className="h-6 w-6 rounded-full bg-slate-600" />
                          </div>
                        )}
                      </button>

                      {/* Product Info */}
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleViewProduct(productId)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <p className="truncate text-[11px] font-medium text-slate-100 hover:text-rose-300">
                              {product.name}
                            </p>
                            {product.category && (
                              <p className="mt-0.5 text-[10px] text-slate-400">{product.category}</p>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemove(productId)}
                            className="flex-shrink-0 rounded-full p-1 text-slate-500 transition-colors hover:bg-rose-500/20 hover:text-rose-400"
                            aria-label="Remove from wishlist"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-emerald-400">
                            Rs {typeof product.price === 'number' ? product.price.toFixed(2) : '0.00'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            disabled={!product.inStock}
                            className="flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-1 text-[10px] font-medium text-rose-300 transition-colors hover:bg-rose-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <ShoppingCart className="h-3 w-3" />
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {products.length > 0 && (
              <div className="border-t border-white/10 px-4 py-3">
                <Link
                  to="/account/profile"
                  onClick={onClose}
                  className="flex w-full items-center justify-center rounded-full border border-white/15 bg-rose-500 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-rose-600"
                >
                  View all wishlist items
                </Link>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default WishlistDrawer

