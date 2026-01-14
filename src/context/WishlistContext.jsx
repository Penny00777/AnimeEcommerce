import { createContext, useContext, useEffect, useState, useMemo } from 'react'
import {
  fetchWishlist,
  addToWishlist as apiAddToWishlist,
  removeFromWishlist as apiRemoveFromWishlist,
  clearWishlist as apiClearWishlist,
} from '../services/wishlistApi.js'
import { useAuth } from './AuthContext.jsx'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function load() {
      if (!user) {
        setProducts([])
        return
      }

      try {
        setLoading(true)
        const data = await fetchWishlist()
        if (isMounted && Array.isArray(data?.products)) {
          setProducts(data.products)
        }
      } catch (error) {
        if (isMounted) {
          setProducts([])
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [user])

  const addToWishlist = async (productId) => {
    if (!user) {
      throw new Error('Please log in to use the wishlist')
    }
    try {
      const data = await apiAddToWishlist({ productId })
      if (Array.isArray(data?.products)) {
        setProducts(data.products)
      }
      return data
    } catch (error) {
      throw error
    }
  }

  const removeFromWishlist = async (productId) => {
    if (!user) {
      throw new Error('Please log in to use the wishlist')
    }
    try {
      const data = await apiRemoveFromWishlist({ productId })
      if (Array.isArray(data?.products)) {
        setProducts(data.products)
      }
      return data
    } catch (error) {
      throw error
    }
  }

  const clearWishlist = async () => {
    if (!user) {
      throw new Error('Please log in to use the wishlist')
    }
    try {
      await apiClearWishlist()
      setProducts([])
    } catch (error) {
      throw error
    }
  }

  const isInWishlist = (productId) => {
    return products.some((p) => p.id === productId || p._id === productId)
  }

  const wishlistCount = useMemo(() => products.length, [products])

  const value = {
    products,
    loading,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    isInWishlist,
    wishlistCount,
  }

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider')
  }
  return ctx
}

