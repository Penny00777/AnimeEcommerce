import { useEffect } from 'react'
import { motion } from 'framer-motion'

function ShippingPolicyPage() {
  useEffect(() => {
    document.title = 'Shipping Policy | Aakaran'
  }, [])

  return (
    <section className="mx-auto max-w-5xl px-4 pb-16 pt-6 text-xs text-slate-200 lg:px-6 lg:pt-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="space-y-6 rounded-3xl border border-white/10 bg-slate-950/90 p-6 shadow-soft-xl"
      >
        <header>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-slate-400">
            Legal
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-50">
            Shipping Policy
          </h1>
          <p className="mt-1 text-[11px] text-slate-400">
            How we prepare, ship, and deliver your statues safely.
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">1. Production time</h2>
          <p>
            Each piece is made to order. Typical production time is 5–14 business days depending on
            complexity, painting requirements, and current workload. We will update your order status
            as it moves through printing, finishing, and packing.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">2. Shipping & Delivery</h2>
          <p>
            We currently ship only within Nepal. We use reliable local courier services and offer
            convenient delivery options across all major cities and regions. At checkout you will see
            available delivery methods and estimated delivery times. Local pickup is also available in
            select areas.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">3. Tracking</h2>
          <p>
            As soon as your order ships, we will email you a tracking number when available. You can
            also view the latest status from your orders page.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">4. Shipping damage</h2>
          <p>
            If a package arrives visibly damaged, please document it with clear photos before opening
            and contact us immediately. We will work with you to repair, replace, or refund the
            affected items.
          </p>
        </section>
      </motion.div>
    </section>
  )
}

export default ShippingPolicyPage
