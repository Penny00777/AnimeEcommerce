import { motion } from 'framer-motion'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'

function OrderSuccessPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-4 pb-16 pt-6 lg:px-6 lg:pt-10">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full rounded-3xl border border-emerald-500/50 bg-emerald-500/10 p-6 text-center text-xs text-emerald-50 shadow-soft-xl backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.05, type: 'spring', stiffness: 260, damping: 18 }}
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 shadow-[0_0_0_1px_rgba(16,185,129,0.4)]"
        >
          <CheckCircle2 className="h-10 w-10 text-emerald-300" />
        </motion.div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-emerald-50 sm:text-3xl">
          Order placed successfully!
        </h1>
        <p className="mt-2 text-[11px] text-emerald-100/90">
          Thank you for trusting us with your collectible. Well start preparing your 3D print and
          share updates as it moves through production and shipping.
        </p>
        <div className="mt-4 inline-flex flex-col items-center rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-[11px] text-emerald-50">
          <span className="text-[10px] uppercase tracking-[0.22em] text-emerald-200/80">
            Order ID
          </span>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(orderId || '')}
            className="mt-1 max-w-xs truncate font-mono text-[11px] font-medium text-emerald-50/90 hover:text-white"
          >
            {orderId}
          </button>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-[11px]">
          <button
            type="button"
            onClick={() => navigate(`/account/orders/${orderId}`)}
            className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-4 py-2 text-[11px] font-semibold text-emerald-950 shadow-soft-xl hover:brightness-110"
          >
            View order details
          </button>
          <Link
            to="/account/orders"
            className="inline-flex items-center justify-center rounded-full border border-emerald-400/70 bg-emerald-500/5 px-4 py-2 text-[11px] font-medium text-emerald-100 hover:bg-emerald-500/15"
          >
            View my orders
          </Link>
          <Link
            to="/category/anime"
            className="inline-flex items-center justify-center rounded-full border border-white/10 bg-slate-950/70 px-4 py-2 text-[11px] font-medium text-emerald-50 hover:border-emerald-400/60"
          >
            Continue shopping
          </Link>
        </div>
      </motion.div>
    </section>
  )
}

export default OrderSuccessPage
