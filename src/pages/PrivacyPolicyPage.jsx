import { useEffect } from 'react'
import { motion } from 'framer-motion'

function PrivacyPolicyPage() {
  useEffect(() => {
    document.title = 'Privacy Policy | Aakaran'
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
            Privacy Policy
          </h1>
          <p className="mt-1 text-[11px] text-slate-400">
            How we collect, use, and protect your personal information when you shop with Aakaran.
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">1. Who we are</h2>
          <p>
            Aakaran is an online studio and storefront specialising in made-to-order 3D printed
            collectibles. When we say "we", "us", or "our", we mean the Aakaran team operating
            this website and fulfilling your orders.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">2. Information we collect</h2>
          <p>We collect only the information we need to provide a smooth shopping experience:</p>
          <ul className="list-disc space-y-1 pl-5 text-[11px] text-slate-300">
            <li>
              <span className="font-semibold">Account details</span> – name, email address, and
              optional profile details you choose to share.
            </li>
            <li>
              <span className="font-semibold">Order information</span> – shipping address, contact
              number, items ordered, totals, and order history.
            </li>
            <li>
              <span className="font-semibold">Technical data</span> – IP address, device and browser
              type, pages visited, and basic analytics to keep the site secure and improve the
              experience.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">3. How we use your data</h2>
          <p>We use your information to:</p>
          <ul className="list-disc space-y-1 pl-5 text-[11px] text-slate-300">
            <li>Process and deliver your orders.</li>
            <li>Send order updates, invoices, and important account alerts.</li>
            <li>
              Improve our catalogue, website performance, and support based on aggregated, anonymous
              usage patterns.
            </li>
          </ul>
          <p>
            We do <span className="font-semibold">not</span> sell your personal information or share
            it with third parties for their own marketing.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">4. Payments</h2>
          <p>
            Payments are processed through trusted providers such as Esewa or cash on delivery
            partners. Your full card or wallet credentials are never stored on our servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">5. Data retention</h2>
          <p>
            We keep your account and order records for as long as you have an active account or as
            required by law for accounting and tax purposes. You can request account deletion from
            within your profile settings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">6. Your rights</h2>
          <p>You can:</p>
          <ul className="list-disc space-y-1 pl-5 text-[11px] text-slate-300">
            <li>Access and update basic information from your profile page.</li>
            <li>Request deletion of your account after any open orders are completed or cancelled.</li>
            <li>Contact us if you have questions about how your data is handled.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">7. Contact</h2>
          <p>
            For any privacy-related questions, reach us via the support page. We aim to respond to
            all requests within a reasonable timeframe.
          </p>
        </section>
      </motion.div>
    </section>
  )
}

export default PrivacyPolicyPage
