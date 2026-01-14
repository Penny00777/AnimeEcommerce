import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ShoppingCart, Heart } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'

function ProductCard({ product, onAddToCart }) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()
  const { user } = useAuth()

  const hasImage = product.imageUrl && !imageError
  const inStock = product.inStock !== false
  const isFeatured = product.featured
  const productId = product._id || product.id
  const inWishlist = isInWishlist(productId)

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (onAddToCart && inStock) {
      onAddToCart(product)
    }
  }

  const handleWishlistToggle = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (!user) {
      toast.error('Please log in to add items to wishlist')
      return
    }

    try {
      if (inWishlist) {
        await removeFromWishlist(productId)
        toast.success('Removed from wishlist')
      } else {
        await addToWishlist(productId)
        toast.success('Added to wishlist')
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update wishlist')
    }
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:border-slate-300/80 hover:shadow-lg dark:border-slate-800/80 dark:bg-slate-950/90 dark:hover:border-slate-700/80"
    >
      {/* Featured Badge */}
      {isFeatured && (
        <div className="absolute left-3 top-3 z-10 rounded-full bg-gradient-to-r from-rose-500 to-fuchsia-500 px-2.5 py-1 text-[10px] font-semibold text-white shadow-lg">
          Featured
        </div>
      )}

      {/* Wishlist Button */}
      <button
        onClick={handleWishlistToggle}
        className={`absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-white dark:bg-slate-900/90 ${
          inWishlist ? 'text-rose-500' : 'text-slate-600 dark:text-slate-400'
        }`}
        aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart
          className={`h-4.5 w-4.5 transition-all ${
            inWishlist ? 'fill-rose-500' : 'fill-transparent'
          }`}
        />
      </button>

      {/* Stock Badge */}
      {!inStock && (
        <div className="absolute right-3 top-14 z-10 rounded-full bg-slate-900/90 px-2.5 py-1 text-[10px] font-semibold text-slate-100 shadow-lg">
          Out of Stock
        </div>
      )}

      {/* Image Container */}
      <Link to={`/product/${product._id}`} className="relative block aspect-square w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
        {hasImage ? (
          <>
            {!imageLoaded && (
              <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-900" />
            )}
            <img
              src={product.imageUrl}
              alt={product.name}
              className={`h-full w-full object-cover object-center transition-transform duration-500 ${
                isHovered ? 'scale-110' : 'scale-100'
              } ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setImageLoaded(true)}
              onError={() => {
                setImageError(true)
                setImageLoaded(true)
              }}
              loading="lazy"
            />
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800">
            <div className="text-center">
              <div className="mx-auto mb-2 h-12 w-12 rounded-full bg-slate-300 dark:bg-slate-700" />
              <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500">No Image</p>
            </div>
          </div>
        )}

        {/* Quick Actions Overlay */}
        <div
          className={`absolute inset-0 flex items-center justify-center gap-2 bg-black/0 transition-all duration-300 ${
            isHovered ? 'bg-black/40 opacity-100' : 'opacity-0'
          }`}
        >
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={isHovered ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
            transition={{ duration: 0.2, delay: 0.05 }}
            onClick={handleAddToCart}
            disabled={!inStock}
            className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-900 shadow-lg transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart className="h-4 w-4" />
            {inStock ? 'Add to Cart' : 'Out of Stock'}
          </motion.button>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        {/* Category */}
        {product.category && (
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {product.category}
          </p>
        )}

        {/* Title */}
        <Link to={`/product/${product._id}`} className="mb-2 block">
          <h3 className="line-clamp-2 text-sm font-semibold leading-tight text-slate-900 transition-colors hover:text-rose-600 dark:text-slate-50 dark:hover:text-rose-400">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        {typeof product.averageRating === 'number' && product.ratingCount > 0 && (
          <div className="mb-2">
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, index) => {
                  const starValue = index + 1
                  const filled = starValue <= Math.round(product.averageRating)
                  return (
                    <svg
                      key={starValue}
                      className={`h-3 w-3 ${
                        filled
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-transparent text-slate-300 dark:text-slate-700'
                      }`}
                      viewBox="0 0 20 20"
                    >
                      <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                    </svg>
                  )
                })}
              </div>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                ({product.ratingCount})
              </span>
            </div>
          </div>
        )}

        {/* Description */}
        {product.description && (
          <p className="mb-3 line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
            {product.description}
          </p>
        )}

        {/* Price and Action */}
        <div className="mt-auto flex items-center justify-between gap-2">
          <div>
            {typeof product.price === 'number' && (
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                Rs {product.price.toFixed(2)}
              </p>
            )}
          </div>
          <Link
            to={`/product/${product._id}`}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-700 transition-colors hover:border-rose-400 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-500 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
          >
            View
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

export default ProductCard

