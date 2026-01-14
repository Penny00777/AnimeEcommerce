import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Bars3Icon,
  ChevronDownIcon,
  ShoppingCartIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { Heart } from 'lucide-react'
import { useCart } from '../../context/CartContext.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { BRAND_NAME, BRAND_TAGLINE } from '../../config/branding.js'
import SearchAutocomplete from '../SearchAutocomplete.jsx'
import { fetchProducts } from '../../services/productApi.js'
import ProductCard from '../ProductCard.jsx'
import toast from 'react-hot-toast'
import logo from '../../assets/logolargenobg.png'

const categories = [
  { id: 'anime', label: 'Anime', path: '/category/anime' },
  { id: 'marvel', label: 'Marvel', path: '/category/marvel' },
  { id: 'cartoons', label: 'Cartoons', path: '/category/cartoons' },
  { id: 'gods', label: 'Gods', path: '/category/gods' },
  { id: 'mythology', label: 'Mythology', path: '/category/mythology' },
]

function Navbar({ onOpenAuth, onOpenCart, onOpenWishlist, onOpenProfile }) {
  const { cartCount, addItem } = useCart()
  const { wishlistCount } = useWishlist()
  const { user, loading } = useAuth()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isCategoryOpen, setIsCategoryOpen] = useState(false)
  const [hoveredCategory, setHoveredCategory] = useState(null)
  const [categoryProducts, setCategoryProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadCategoryProducts() {
      if (!hoveredCategory) {
        setCategoryProducts([])
        return
      }

      try {
        setLoadingProducts(true)
        const data = await fetchProducts({ category: hoveredCategory, limit: 8 })
        if (!cancelled) {
          setCategoryProducts(data?.products || [])
        }
      } catch (error) {
        if (!cancelled) {
          setCategoryProducts([])
        }
      } finally {
        if (!cancelled) {
          setLoadingProducts(false)
        }
      }
    }

    // Add a small delay to avoid fetching on quick mouse movements
    const timeoutId = setTimeout(() => {
      loadCategoryProducts()
    }, 200)

    return () => {
      cancelled = true
      clearTimeout(timeoutId)
    }
  }, [hoveredCategory])

  const handleAddToCart = async (product) => {
    try {
      await addItem(product, 1)
      toast.success(`${product.name} added to cart`)
    } catch (error) {
      toast.error(error.message || 'Failed to add to cart')
    }
  }

  const headerClasses = isScrolled
    ? 'border-b shadow-soft-xl backdrop-blur-xl bg-white/90 text-slate-900 dark:bg-slate-900/90 dark:border-white/10 dark:text-slate-100'
    : 'border-b bg-[linear-gradient(to_bottom,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0.95)_15%,rgb(100_116_139)_100%)] text-slate-900 dark:bg-[linear-gradient(to_bottom,rgb(12_21_31)_0%,rgb(30_41_59)_100%)] dark:border-white/5 dark:text-slate-100'

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`fixed inset-x-0 top-0 z-50 ${headerClasses}`}
    >
      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <div
          className={`flex items-center gap-4 transition-all duration-300 ${
            isScrolled ? 'h-24' : 'h-27'
          }`}
        >
          {/* Brand */}
          <Link to="/" className="flex items-center">
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="flex items-center justify-center"
            >
              <img
                src={logo}
                alt={BRAND_NAME}
                className={`transition-all duration-300 drop-shadow-md ${
                  isScrolled ? 'h-11 w-auto' : 'h-13 w-auto sm:h-15 sm:w-auto'
                } object-contain`}
              />
            </motion.div>
          </Link>

          {/* Desktop nav: Home + categories dropdown */}
          <nav className="hidden flex-1 items-center justify-center md:flex">
            <div className="flex items-center gap-4">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-rose-500'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-50'
                  }`
                }
              >
                Home
              </NavLink>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsCategoryOpen((open) => !open)}
                  onMouseEnter={() => setIsCategoryOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/70 px-5 py-2.5 text-sm font-medium text-slate-100 shadow-inner shadow-black/40 hover:border-rose-400/70 hover:text-rose-100"
                >
                  <span>Browse categories</span>
                    <ChevronDownIcon
                    className={`h-5 w-5 transition-transform duration-200 ${
                      isCategoryOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isCategoryOpen && (
                  <div
                    className="absolute left-0 z-40 mt-2 flex overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-950/95 text-sm shadow-soft-xl"
                    onMouseLeave={() => {
                      setIsCategoryOpen(false)
                      setHoveredCategory(null)
                    }}
                  >
                    {/* Categories List */}
                    <div className="w-56 p-1.5">
                      {categories.map((category) => (
                        <NavLink
                          key={category.id}
                          to={category.path}
                          onMouseEnter={() => setHoveredCategory(category.id)}
                          className={({ isActive }) =>
                            `flex items-center justify-between rounded-xl px-4 py-2.5 transition-colors duration-150 ${
                              isActive || hoveredCategory === category.id
                                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/40'
                                : 'text-slate-200 hover:bg-white/5'
                            }`
                          }
                          onClick={() => {
                            setIsCategoryOpen(false)
                            setIsMobileOpen(false)
                            setHoveredCategory(null)
                          }}
                        >
                          <span>{category.label}</span>
                        </NavLink>
                      ))}
                    </div>

                    {/* Products Panel */}
                    {hoveredCategory && (
                      <div className="w-[400px] border-l border-slate-800/80 bg-slate-950/98 p-4">
                        <h3 className="mb-3 text-sm font-semibold text-slate-100">
                          {categories.find((c) => c.id === hoveredCategory)?.label} Products
                        </h3>
                        {loadingProducts ? (
                          <div className="space-y-2">
                            {Array.from({ length: 6 }).map((_, index) => (
                              <div
                                key={index}
                                className="h-6 animate-pulse rounded bg-slate-900/60"
                              />
                            ))}
                          </div>
                        ) : categoryProducts.length > 0 ? (
                          <div className="max-h-[500px] space-y-1 overflow-y-auto">
                            {categoryProducts.map((product) => (
                              <button
                                key={product._id}
                                type="button"
                                className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs text-slate-200 transition-colors hover:bg-rose-500/20 hover:text-rose-100"
                                onClick={() => {
                                  navigate(`/product/${product._id}`)
                                  setIsCategoryOpen(false)
                                  setHoveredCategory(null)
                                }}
                              >
                                {product.name}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400">No products found in this category</p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </nav>

          {/* Right section */}
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {/* Search (desktop) */}
            <div className="hidden items-center sm:flex sm:w-64 lg:w-80 xl:w-96 ">
              <SearchAutocomplete
                variant="desktop"
                placeholder="Search figures, characters..."
                onNavigateToSearch={(term) => {
                  navigate(`/?q=${encodeURIComponent(term)}`)
                  setIsMobileOpen(false)
                }}
                onNavigateToProduct={(id) => {
                  navigate(`/product/${id}`)
                  setIsMobileOpen(false)
                }}
              />
            </div>

            {/* Auth / profile (desktop) */}
            {!loading && !user && (
              <div className="hidden items-center gap-1 sm:flex">
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('login')}
                  className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('signup')}
                  className="rounded-full bg-rose-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600"
                >
                  Sign up
                </button>
              </div>
            )}

            {!loading && user && (
              <button
                type="button"
                onClick={() => onOpenProfile?.()}
                className="hidden h-11 w-11 items-center justify-center rounded-full  from-rose-500 via-fuchsia-500 to-sky-400 text-sm font-semibold text-white shadow-soft-xl sm:inline-flex"
              >
                {(user.name || user.email || 'U').charAt(0).toUpperCase()}
              </button>
            )}

            {/* Wishlist */}
            {user && (
              <button
                type="button"
                onClick={() => onOpenWishlist?.()}
                className="relative flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 shadow-sm hover:border-rose-400 hover:text-rose-600 dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-100 dark:shadow-soft-xl dark:hover:border-rose-400/70 dark:hover:text-rose-100"
              >
                <Heart className="h-6 w-6" />
                {wishlistCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-[1.35rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white shadow-md shadow-rose-500/50">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}

            {/* Cart */}
            <button
              type="button"
              onClick={() => onOpenCart?.()}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 shadow-sm hover:border-rose-400 hover:text-rose-600 dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-100 dark:shadow-soft-xl dark:hover:border-rose-400/70 dark:hover:text-rose-100"
            >
              <ShoppingCartIcon className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-[1.35rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white shadow-md shadow-rose-500/50">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setIsMobileOpen((open) => !open)}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 shadow-sm hover:border-rose-400 hover:text-rose-600 dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-100 dark:shadow-soft-xl dark:hover:border-rose-400/70 dark:hover:text-rose-100 md:hidden"
            >
              {isMobileOpen ? (
                <XMarkIcon className="h-6 w-6" />
              ) : (
                <Bars3Icon className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile panel */}
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="pb-4 md:hidden"
          >
            <div className="mb-3 mt-1">
              <SearchAutocomplete
                variant="mobile"
                placeholder="Search 3D prints..."
                onNavigateToSearch={(term) => {
                  navigate(`/?q=${encodeURIComponent(term)}`)
                  setIsMobileOpen(false)
                }}
                onNavigateToProduct={(id) => {
                  navigate(`/product/${id}`)
                  setIsMobileOpen(false)
                }}
              />
            </div>

            <nav className="mb-3 flex flex-wrap gap-1.5">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-rose-500 text-white shadow-md shadow-rose-500/40'
                      : 'bg-slate-900/80 text-slate-200 hover:bg-white/10'
                  }`
                }
                onClick={() => setIsMobileOpen(false)}
              >
                Home
              </NavLink>

              {categories.map((category) => (
                <NavLink
                  key={category.id}
                  to={category.path}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-rose-500 text-white shadow-md shadow-rose-500/40'
                        : 'bg-slate-900/80 text-slate-200 hover:bg-white/10'
                    }`
                  }
                  onClick={() => setIsMobileOpen(false)}
                >
                  {category.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              {!loading && !user && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth?.('login')}
                    className="flex-1 rounded-full border border-white/15 bg-slate-950/80 px-4 py-2.5 text-sm font-medium text-slate-100 hover:border-rose-400/80 hover:text-rose-100"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth?.('signup')}
                    className="flex-1 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600"
                  >
                    Sign up
                  </button>
                </>
              )}

              {!loading && user && (
                <button
                  type="button"
                  onClick={() => onOpenProfile?.()}
                  className="flex-1 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600"
                >
                  View profile
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </motion.header>
  )
}

export default Navbar
