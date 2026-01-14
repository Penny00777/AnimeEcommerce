import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { MapPin, Phone, User, Wallet, DollarSign } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { fetchAddresses, createAddress } from '../services/addressApi.js'
import { createOrder } from '../services/orderApi.js'

function CheckoutPage() {
  const { items, subtotal, sync } = useCart()
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  const [addressLoading, setAddressLoading] = useState(false)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('COD')
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Nepal',
  })

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/')
    }
  }, [authLoading, user, navigate])

  useEffect(() => {
    let isMounted = true

    async function loadAddresses() {
      if (!user) return
      try {
        setAddressLoading(true)
        const data = await fetchAddresses()
        const addresses = data.addresses || []
        if (isMounted && addresses.length > 0) {
          const primary = addresses.find((addr) => addr.isDefault) || addresses[0]
          setForm({
            fullName: primary.fullName || '',
            phone: primary.phone || '',
            line1: primary.line1 || '',
            line2: primary.line2 || '',
            city: primary.city || '',
            state: primary.state || '',
            postalCode: primary.postalCode || '',
            country: 'Nepal',
          })
        }
      } catch (error) {
        // ignore, user can still fill form
      } finally {
        if (isMounted) setAddressLoading(false)
      }
    }

    loadAddresses()

    return () => {
      isMounted = false
    }
  }, [user])

  const shipping = useMemo(() => (items.length > 0 ? 5 : 0), [items.length])
  const total = useMemo(() => subtotal + shipping, [subtotal, shipping])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const validateForm = () => {
    const required = ['fullName', 'phone', 'line1', 'city', 'state', 'postalCode', 'country']
    const missing = required.filter((key) => !form[key])
    if (missing.length > 0) {
      toast.error('Please fill all required address fields')
      return false
    }
    if (items.length === 0) {
      toast.error('Your cart is empty')
      return false
    }
    return true
  }

  const startEsewaPayment = (esewa) => {
    if (!esewa || !esewa.paymentUrl || !esewa.params) return

    const form = document.createElement('form')
    form.method = 'POST'
    form.action = esewa.paymentUrl

    Object.entries(esewa.params).forEach(([key, value]) => {
      const input = document.createElement('input')
      input.type = 'hidden'
      input.name = key
      input.value = String(value)
      form.appendChild(input)
    })

    document.body.appendChild(form)
    form.submit()
  }

  const handlePlaceOrder = async () => {
    if (!user || authLoading) return
    if (!validateForm()) return

    try {
      setPlacingOrder(true)

      try {
        await createAddress({
          fullName: form.fullName,
          phone: form.phone,
          line1: form.line1,
          line2: form.line2,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
          label: 'home',
          isDefault: true,
        })
      } catch (addressError) {
        // ignore failures, order can still proceed
      }

      if (paymentMethod === 'ESEWA') {
        toast.loading('Redirecting to Esewa…', { id: 'esewa-flow' })
      }

      const payload = {
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity ?? 1,
        })),
        shippingAddress: {
          fullName: form.fullName,
          phone: form.phone,
          addressLine1: form.line1,
          addressLine2: form.line2,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        },
        paymentMethod,
        totalPrice: total,
      }

      const data = await createOrder(payload)
      const order = data.order ?? data
      if (paymentMethod === 'ESEWA') {
        const esewa = data.esewa
        if (!esewa) {
          toast.error('Esewa payment is not available right now', { id: 'esewa-flow' })
        } else {
          startEsewaPayment(esewa)
        }
      } else {
        toast.success('Order placed with Cash on Delivery')
        await sync()
        navigate(`/order-success/${order._id}`)
      }
    } catch (error) {
      toast.error(error?.message || 'Failed to place order')
    } finally {
      setPlacingOrder(false)
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-6 lg:px-6 lg:pt-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-slate-400">
              Checkout
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
              Shipping &amp; payment
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Confirm where to ship your collectibles and choose between Esewa or Cash on Delivery.
            </p>
          </div>
          <Link
            to="/cart"
            className="text-[11px] font-medium text-sky-300 hover:text-sky-200"
          >
            ← Back to cart
          </Link>
        </header>

        <div className="grid gap-5 lg:grid-cols-[1.7fr,1.1fr]">
          <div className="space-y-4">
            <section className="rounded-3xl border border-white/10 bg-slate-950/85 p-4 text-xs text-slate-200 shadow-soft-xl">
              <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                <User className="h-3.5 w-3.5" />
                <span>Shipping address</span>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-300">
                    Full name
                    <input
                      value={form.fullName}
                      onChange={(event) => handleChange('fullName', event.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-rose-500/70 focus:outline-none"
                      placeholder="Your full name"
                    />
                  </label>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-300">
                    Mobile
                    <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2">
                      <Phone className="h-3.5 w-3.5 text-slate-500" />
                      <input
                        value={form.phone}
                        onChange={(event) => handleChange('phone', event.target.value)}
                        className="w-full bg-transparent text-[11px] text-slate-100 placeholder:text-slate-500 focus:outline-none"
                        placeholder="98XXXXXXXX"
                      />
                    </div>
                  </label>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-300">
                    Country
                    <div className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-[11px] text-slate-100">
                      Nepal
                    </div>
                    <input
                      type="hidden"
                      value="Nepal"
                      readOnly
                    />
                  </label>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-300">
                    Street / Area
                    <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-500" />
                      <input
                        value={form.line1}
                        onChange={(event) => handleChange('line1', event.target.value)}
                        className="w-full bg-transparent text-[11px] text-slate-100 placeholder:text-slate-500 focus:outline-none"
                        placeholder="Street, area, landmark"
                      />
                    </div>
                  </label>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-300">
                    Apartment, building, etc. (optional)
                    <input
                      value={form.line2}
                      onChange={(event) => handleChange('line2', event.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-rose-500/70 focus:outline-none"
                      placeholder="Floor, flat number, nearby shop…"
                    />
                  </label>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-300">
                    City
                    <input
                      value={form.city}
                      onChange={(event) => handleChange('city', event.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-rose-500/70 focus:outline-none"
                      placeholder="Kathmandu"
                    />
                  </label>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-300">
                    State / Province
                    <input
                      value={form.state}
                      onChange={(event) => handleChange('state', event.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-rose-500/70 focus:outline-none"
                      placeholder="Bagmati"
                    />
                  </label>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-300">
                    Postal code
                    <input
                      value={form.postalCode}
                      onChange={(event) => handleChange('postalCode', event.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-rose-500/70 focus:outline-none"
                      placeholder="44600"
                    />
                  </label>
                </div>
              </div>
              {addressLoading && (
                <p className="mt-2 text-[10px] text-slate-500">Loading saved addresses…</p>
              )}
            </section>

            <section className="rounded-3xl border border-white/10 bg-slate-950/85 p-4 text-xs text-slate-200 shadow-soft-xl">
              <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                <Wallet className="h-3.5 w-3.5" />
                <span>Payment method</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  className={`flex items-start gap-3 rounded-2xl border px-3 py-2 text-left text-[11px] transition-colors ${
                    paymentMethod === 'COD'
                      ? 'border-emerald-400/70 bg-emerald-500/10 text-emerald-50 shadow-soft-xl'
                      : 'border-white/10 bg-slate-950/80 text-slate-200 hover:border-emerald-400/60'
                  }`}
                >
                  <DollarSign className="mt-0.5 h-4 w-4" />
                  <div>
                    <p className="font-semibold">Cash on Delivery</p>
                    <p className="mt-0.5 text-[10px] text-slate-300">
                      Pay in cash when your collectible is delivered. Recommended if you prefer
                      offline payments.
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('ESEWA')}
                  className={`flex items-start gap-3 rounded-2xl border px-3 py-2 text-left text-[11px] transition-colors ${
                    paymentMethod === 'ESEWA'
                      ? 'border-sky-400/70 bg-sky-500/10 text-sky-50 shadow-soft-xl'
                      : 'border-white/10 bg-slate-950/80 text-slate-200 hover:border-sky-400/60'
                  }`}
                >
                  <Wallet className="mt-0.5 h-4 w-4" />
                  <div>
                    <p className="font-semibold">Esewa</p>
                    <p className="mt-0.5 text-[10px] text-slate-300">
                      Instant digital wallet payment via Esewa. We simulate the success, no real
                      charge is made in this demo.
                    </p>
                  </div>
                </button>
              </div>
            </section>
          </div>

          <aside className="space-y-3">
            <section className="rounded-3xl border border-white/10 bg-slate-950/85 p-4 text-xs text-slate-200 shadow-soft-xl">
              <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                Order summary
              </h2>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {items.map((item) => {
                  const hasImage = item.imageUrl && item.imageUrl.trim()
                  return (
                    <div key={item.id} className="flex gap-3 rounded-xl border border-white/10 bg-slate-900/50 p-2.5">
                      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-slate-800">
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
                        <p className="text-[11px] font-medium text-slate-100 truncate">
                          {item.name ?? '3D print'}
                        </p>
                        {item.category && (
                          <p className="text-[9px] uppercase tracking-[0.15em] text-slate-400">
                            {item.category}
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] text-slate-400">
                            Qty: <span className="font-medium text-slate-200">{item.quantity ?? 1}</span>
                          </p>
                          <p className="text-[10px] text-slate-400">
                            <span className="text-slate-300">Rs {Number(item.price ?? 0).toFixed(2)}</span> each
                          </p>
                        </div>
                        <p className="text-[11px] font-semibold text-emerald-300">
                          Rs {((item.price ?? 0) * (item.quantity ?? 1)).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  )
                })}
                {items.length === 0 && (
                  <p className="text-[11px] text-slate-400">No items in cart.</p>
                )}
              </div>
              <div className="mt-3 space-y-1 text-[11px]">
                <div className="flex items-center justify-between">
                  <span>Items subtotal</span>
                  <span className="font-semibold text-emerald-300">
                    Rs {subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Shipping</span>
                  <span className="font-semibold text-slate-100">
                    {shipping > 0 ? `Rs ${shipping.toFixed(2)}` : 'Free'}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[12px] font-semibold">
                  <span>Total</span>
                  <span className="text-emerald-300">
                    Rs {total.toFixed(2)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={placingOrder || items.length === 0}
                className="mt-4 flex w-full items-center justify-center rounded-full bg-rose-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600 disabled:opacity-60"
              >
                {placingOrder
                  ? paymentMethod === 'ESEWA'
                    ? 'Processing Esewa payment…'
                    : 'Placing order…'
                  : 'Place order'}
              </button>
              <p className="mt-2 text-[10px] text-slate-500">
                By placing this order, you agree to receive order updates on your email/phone.
              </p>
            </section>
          </aside>
        </div>
      </motion.div>
    </section>
  )
}

export default CheckoutPage
