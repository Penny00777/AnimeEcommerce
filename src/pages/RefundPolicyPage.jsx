import { useEffect } from 'react'
import { motion } from 'framer-motion'

function RefundPolicyPage() {
  useEffect(() => {
    document.title = 'Refund & Cancellation Policy | Aakaran'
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
            Refund &amp; Cancellation Policy
          </h1>
          <p className="mt-1 text-[11px] text-slate-400">
            How cancellations, returns, and refunds work for made-to-order collectibles.
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">1. Before production starts</h2>
          <p>
            If you change your mind shortly after placing an order and we have not yet started
            printing or preparation, you can request a cancellation from your order page. We will
            refund you in full.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">2. After production has started</h2>
          <p>
            Once printing, post-processing, or painting has begun, cancellations are handled case by
            case. If we agree to cancel, we may issue a partial refund to cover materials and work
            already completed.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">3. Damaged or incorrect items</h2>
          <p>
            If your item arrives damaged or significantly different from the description, contact us
            within 3 days of delivery with clear photos of the issue and the packaging. We will
            either repair, replace, or refund the item depending on stock and severity of the
            problem.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">4. Eligible returns</h2>
          <p>
            Because our products are produced to order, returns for change of mind are generally not
            accepted once a piece has been delivered in good condition. Exceptions may be made at our
            discretion.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">5. Refund timelines</h2>
          <p>
            Approved refunds are initiated from our side within a few business days. Depending on
            your payment provider, it may take additional time for the amount to reflect in your
            account.
          </p>
        </section>
      </motion.div>
    </section>
  )
}

export default RefundPolicyPage
