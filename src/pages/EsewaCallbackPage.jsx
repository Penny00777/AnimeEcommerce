import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useOrders } from '../context/OrdersContext.jsx'
import { verifyEsewaPayment } from '../services/orderApi.js'

function EsewaCallbackPage({ mode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { upsertOrder } = useOrders()

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const orderId = params.get('oid')
    const amount = params.get('amt')
    const refId = params.get('refId')

    if (mode === 'success') {
      if (!orderId || !amount || !refId) {
        toast.error('Missing Esewa payment details. Please check your orders.')
        navigate('/account/orders', { replace: true })
        return
      }

      ;(async () => {
        try {
          const data = await verifyEsewaPayment(orderId, {
            amount: Number(amount),
            refId,
          })
          const order = data.order ?? data
          if (order && order._id) {
            upsertOrder(order)
          }
          toast.success('Esewa payment verified')
          navigate(`/order-success/${orderId}`, { replace: true })
        } catch (error) {
          toast.error(error?.message || 'Failed to verify Esewa payment')
          navigate('/account/orders', { replace: true })
        }
      })()
    } else {
      toast.error('Esewa payment was cancelled or failed. Your order may still be pending payment.')
      navigate('/account/orders', { replace: true })
    }
  }, [location.search, mode, navigate, upsertOrder])

  return null
}

export default EsewaCallbackPage
