import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { ShoppingCart, Package, ShieldCheck } from 'lucide-react'
import { fetchProductById, rateProduct as apiRateProduct } from '../services/productApi.js'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import RatingStars from '../components/RatingStars.jsx'

function ProductDetailPage() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const { addItem, loading: cartLoading } = useCart()
  const { user, loading: authLoading } = useAuth()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [ratingValue, setRatingValue] = useState(0)
  const [ratingCount, setRatingCount] = useState(0)
  const [ratingSubmitting, setRatingSubmitting] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        setLoading(true)
        setError('')
        const data = await fetchProductById(productId)
        if (isMounted) {
          const loaded = data.product ?? null
          setProduct(loaded)
          if (loaded) {
            setRatingValue(Number(loaded.averageRating ?? 0))
            setRatingCount(Number(loaded.ratingCount ?? 0))
          } else {
            setRatingValue(0)
            setRatingCount(0)
          }
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load product')
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [productId])

  const handleAddToCart = async () => {
    if (!product) return
    if (!user && !authLoading) {
      toast.error('Please log in to add items to your cart')
      return
    }

    try {
      await addItem(product, 1)
      toast.success('Added to cart')
    } catch (err) {
      toast.error(err?.message || 'Failed to add to cart')
    }
  }

  const handleRate = async (nextValue) => {
    if (!product) return

    if (!user && !authLoading) {
      toast.error('Please log in to rate products')
      return
    }

    const previousValue = ratingValue
    const previousCount = ratingCount

    setRatingSubmitting(true)
    setRatingValue(nextValue)
    if (ratingCount === 0) {
      setRatingCount(1)
    }

    try {
      const data = await apiRateProduct(productId, nextValue)
      const updated = data?.product
      if (updated) {
        const nextAvg = Number(updated.averageRating ?? 0)
        const nextCount = Number(updated.ratingCount ?? 0)
        setRatingValue(nextAvg)
        setRatingCount(nextCount)
        setProduct((prev) => (prev ? { ...prev, averageRating: nextAvg, ratingCount: nextCount } : prev))
      }
      toast.success('Rating updated')
    } catch (err) {
      setRatingValue(previousValue)
      setRatingCount(previousCount)
      toast.error(err?.message || 'Failed to submit rating')
    } finally {
      setRatingSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-6 lg:px-6 lg:pt-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 text-[11px] font-medium text-slate-400 hover:text-sky-300"
        >
          ← Back
        </button>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-[1.1fr,1.2fr]">
            <div className="h-64 animate-pulse rounded-3xl bg-slate-900/80 md:h-80" />
            <div className="space-y-3">
              <div className="h-6 w-2/3 animate-pulse rounded-full bg-slate-900/80" />
              <div className="h-4 w-1/3 animate-pulse rounded-full bg-slate-900/80" />
              <div className="h-4 w-full animate-pulse rounded-2xl bg-slate-900/80" />
              <div className="h-4 w-5/6 animate-pulse rounded-2xl bg-slate-900/80" />
            </div>
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-100">
            {error}
          </div>
        ) : !product ? (
          <div className="rounded-3xl border border-slate-700/80 bg-slate-950/80 p-6 text-sm text-slate-300">
            Product not found.
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-[1.1fr,1.2fr] md:items-start">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-950/90 shadow-soft-xl"
            >
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-72 w-full object-cover object-center md:h-80"
                  loading="lazy"
                />
              ) : (
                <div className="h-72 w-full bg-[radial-gradient(circle_at_0%_0%,#f97316_0,transparent_55%),radial-gradient(circle_at_100%_100%,#a855f7_0,transparent_55%)] opacity-90 md:h-80" />
              )}
            </motion.div>

            <div className="space-y-5 text-xs text-slate-200">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-slate-400">
                  {product.category}
                </p>
                <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
                  {product.name}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[11px]">
                <RatingStars
                  value={ratingValue}
                  count={ratingCount}
                  size="md"
                  disabled={!user || ratingSubmitting}
                  disabledReason={user ? 'Submitting rating…' : 'Log in to rate this product'}
                  onChange={handleRate}
                />
                <span className="text-sm font-semibold text-emerald-400">
                  Rs {Number(product.price ?? 0).toFixed(2)}
                </span>
              </div>

              {product.description && (
                <p className="max-w-prose text-[13px] leading-relaxed text-slate-300">
                  {product.description}
                </p>
              )}

              <div className="grid gap-3 text-[11px] text-slate-300 sm:grid-cols-3">
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/80 px-3 py-2">
                  <Package className="h-4 w-4 text-sky-300" />
                  <div>
                    <p className="font-medium text-slate-100">High-detail resin</p>
                    <p className="text-[10px] text-slate-400">Optimized for collectors & displays.</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/80 px-3 py-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" />
                  <div>
                    <p className="font-medium text-slate-100">Secure packaging</p>
                    <p className="text-[10px] text-slate-400">Shock-protected, collector-safe shipping.</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/80 px-3 py-2">
                  <ShoppingCart className="h-4 w-4 text-rose-300" />
                  <div>
                    <p className="font-medium text-slate-100">Made-to-order</p>
                    <p className="text-[10px] text-slate-400">Printed on demand, limited batch runs.</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={cartLoading}
                  onClick={handleAddToCart}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600 disabled:opacity-60"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>{cartLoading ? 'Updating cart…' : 'Add to cart'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/cart')}
                  className="inline-flex items-center justify-center rounded-full border border-white/15 bg-slate-950/80 px-4 py-2.5 text-[11px] font-medium text-slate-200 hover:border-sky-400/70 hover:text-sky-100"
                >
                  View cart
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </section>
  )
}

export default ProductDetailPage
