import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useParams } from 'react-router-dom'
import { fetchProducts } from '../services/productApi.js'
import ProductCard from '../components/ProductCard.jsx'
import { useCart } from '../context/CartContext.jsx'
import toast from 'react-hot-toast'

const LABELS = {
  anime: 'Anime figures',
  marvel: 'Marvel characters',
  cartoons: 'Cartoon icons',
  gods: 'Religious & deity statues',
  mythology: 'Mythological legends',
}

function CategoryPage() {
  const { categoryId } = useParams()
  const label = LABELS[categoryId] ?? 'All collectibles'
  const { addItem } = useCart()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const handleAddToCart = async (product) => {
    try {
      await addItem(product, 1)
      toast.success(`${product.name} added to cart`)
    } catch (error) {
      toast.error(error.message || 'Failed to add to cart')
    }
  }

  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        setLoading(true)
        setError('')
        const data = await fetchProducts({ category: categoryId })
        if (isMounted) {
          setProducts(data.products ?? [])
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load products')
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [categoryId])

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-6 lg:px-6 lg:pt-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-slate-400">
          Category
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
          {label}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          A curated selection of ultra-detailed 3D printed pieces tailored for this category.
        </p>

        <div className="mt-8">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-52 animate-pulse rounded-3xl border border-slate-200/70 bg-slate-100/60 dark:border-slate-800/80 dark:bg-slate-900/60"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/5 p-4 text-sm text-rose-100">
              {error}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300/70 bg-slate-50/80 p-6 text-sm text-slate-500 dark:border-slate-700/70 dark:bg-slate-950/60 dark:text-slate-400">
              No products in this category yet. Once you insert products into MongoDB, they will
              appear here automatically.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} onAddToCart={handleAddToCart} />
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </section>
  )
}

export default CategoryPage
