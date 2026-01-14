import { createContext, useContext, useEffect, useState } from 'react'
import { getMyOrders } from '../services/orderApi.js'
import { useAuth } from './AuthContext.jsx'

const OrdersContext = createContext(null)

export function OrdersProvider({ children }) {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function load() {
      if (!user) {
        setOrders([])
        return
      }

      try {
        setLoading(true)
        const data = await getMyOrders()
        if (isMounted && Array.isArray(data?.orders)) {
          setOrders(data.orders)
        }
      } catch (error) {
        if (isMounted) {
          setOrders([])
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

  const refreshOrders = async () => {
    if (!user) return []
    const data = await getMyOrders()
    if (Array.isArray(data?.orders)) {
      setOrders(data.orders)
      return data.orders
    }
    return []
  }

  const upsertOrder = (updated) => {
    setOrders((prev) => {
      const index = prev.findIndex((order) => order._id === updated._id)
      if (index === -1) {
        return [updated, ...prev]
      }
      const next = [...prev]
      next[index] = updated
      return next
    })
  }

  const value = {
    orders,
    loading,
    refreshOrders,
    upsertOrder,
  }

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
}

export function useOrders() {
  const ctx = useContext(OrdersContext)
  if (!ctx) {
    throw new Error('useOrders must be used within an OrdersProvider')
  }
  return ctx
}
