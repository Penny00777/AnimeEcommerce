import { useEffect } from 'react'
import { motion } from 'framer-motion'

function SupportPage() {
  useEffect(() => {
    document.title = 'Support & Contact | Aakaran'
  }, [])

  return (
    <section className="mx-auto max-w-4xl px-4 pb-16 pt-6 text-xs text-slate-200 lg:px-6 lg:pt-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="space-y-6 rounded-3xl border border-white/10 bg-slate-950/90 p-6 shadow-soft-xl"
      >
        <header>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-slate-400">
            Help
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-50">
            Support &amp; contact
          </h1>
          <p className="mt-1 text-[11px] text-slate-400">
            Reach out if you have questions about an order, a statue, or using the site.
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">Order help</h2>
          <p>
            For the fastest support, sign in and open the order you need help with. Use the
            "Support" section of your account to share details and photos – this lets us see your
            order history and respond accurately.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">Email</h2>
          <p>
            You can also email our small team at
            <span className="font-semibold"> support@aakaran.com</span>. Include your order ID
            if your question is about a recent purchase.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">What to include</h2>
          <ul className="list-disc space-y-1 pl-5 text-[11px] text-slate-300">
            <li>Your order ID and the name of the product.</li>
            <li>Clear description of the issue or question.</li>
            <li>Photos of any damage, packing, or defects if relevant.</li>
          </ul>
        </section>
      </motion.div>
    </section>
  )
}

export default SupportPage
