import { useEffect } from 'react'
import { motion } from 'framer-motion'

function TermsPage() {
  useEffect(() => {
    document.title = 'Terms & Conditions | Aakaran'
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
            Terms &amp; Conditions
          </h1>
          <p className="mt-1 text-[11px] text-slate-400">
            The rules for using the Aakaran website and purchasing 3D printed collectibles from us.
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">1. Using this website</h2>
          <p>
            By creating an account or placing an order on Aakaran, you confirm that you are at
            least 18 years old, or using the site with the permission of a parent or guardian.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">2. Product information</h2>
          <p>
            Each statue or print is made to order. Colours and finishes may vary slightly from the
            photos due to lighting, screen calibration, and the hand-finished nature of the work.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">3. Pricing &amp; currencies</h2>
          <p>
            All prices shown on the website are inclusive of applicable taxes unless otherwise
            stated. Shipping fees are calculated and displayed at checkout before you confirm your
            order.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">4. Orders and acceptance</h2>
          <p>
            When you place an order, you will receive an email confirmation. An order is only
            considered accepted once we have confirmed availability and begun production. We reserve
            the right to cancel and refund orders in cases of suspected fraud, payment failure, or
            obvious pricing errors.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">5. User responsibilities</h2>
          <p>
            You are responsible for keeping your account credentials secure and for all activity that
            happens under your account. Notify us immediately if you suspect unauthorised access.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">6. Intellectual property</h2>
          <p>
            All content on this website, including designs, photos, text, and branding, is owned by
            Aakaran or used with permission. You may not reuse it without our written consent.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-50">7. Changes to these terms</h2>
          <p>
            We may update these terms from time to time to reflect changes in our services or legal
            requirements. The latest version will always be available on this page.
          </p>
        </section>
      </motion.div>
    </section>
  )
}

export default TermsPage
