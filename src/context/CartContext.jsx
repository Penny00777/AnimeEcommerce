import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { fetchCart, addToCart, updateCartItem, removeCartItem } from '../services/cartApi.js'
import { useAuth } from './AuthContext.jsx'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function load() {
      if (!user) {
        setItems([])
        return
      }

      try {
        setLoading(true)
        const data = await fetchCart()
        if (isMounted && Array.isArray(data?.items)) {
          setItems(data.items)
        }
      } catch (error) {
        if (isMounted) {
          setItems([])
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

  const sync = async () => {
    if (!user) {
      setItems([])
      return []
    }
    const data = await fetchCart()
    if (Array.isArray(data?.items)) {
      setItems(data.items)
      return data.items
    }
    setItems([])
    return []
  }

  const addItem = async (product, quantity = 1) => {
    if (!user) {
      throw new Error('Please log in to use the cart')
    }
    const data = await addToCart({ productId: product._id, quantity })
    if (Array.isArray(data?.items)) {
      setItems(data.items)
    }
    return data
  }

  const updateItem = async (productId, quantity) => {
    if (!user) {
      throw new Error('Please log in to use the cart')
    }
    const data = await updateCartItem({ productId, quantity })
    if (Array.isArray(data?.items)) {
      setItems(data.items)
    }
    return data
  }

  const removeItem = async (productId) => {
    if (!user) {
      throw new Error('Please log in to use the cart')
    }
    const data = await removeCartItem(productId)
    if (Array.isArray(data?.items)) {
      setItems(data.items)
    }
    return data
  }

  const clearCart = () => {
    setItems([])
  }

  const cartCount = useMemo(
    () => items.reduce((total, item) => total + (item.quantity ?? 1), 0),
    [items],
  )

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + (item.price ?? 0) * (item.quantity ?? 1), 0),
    [items],
  )

  const value = {
    items,
    loading,
    cartCount,
    subtotal,
    sync,
    addItem,
    updateItem,
    removeItem,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
