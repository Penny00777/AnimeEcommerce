import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { requestPasswordReset } from '../services/authApi.js'

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmed = email.trim().toLowerCase()
    if (!trimmed) {
      toast.error('Enter the email address linked to your account')
      return
    }

    try {
      setSubmitting(true)
      await requestPasswordReset({ email: trimmed })
      setDone(true)
      toast.success('If this email exists, we have sent a reset link')
    } catch (error) {
      const message = error?.message || 'Unable to start password reset'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-lg px-4 pb-16 pt-6 lg:px-6 lg:pt-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="rounded-3xl border border-white/10 bg-slate-950/90 p-6 text-xs text-slate-100 shadow-soft-xl"
      >
        <header className="mb-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-slate-400">
            Password help
          </p>
          <h1 className="mt-1 font-display text-xl font-semibold tracking-tight text-slate-50">
            Forgot your password?
          </h1>
          <p className="mt-1 text-[11px] text-slate-400">
            Enter the email you used to sign up. If we find a matching account, we will send a secure
            link that lets you choose a new password.
          </p>
        </header>

        {done ? (
          <div className="space-y-3 text-[11px] text-slate-300">
            <p>
              If there is an account for <span className="font-semibold">{email}</span>, a reset
              link is on its way. Check your inbox and spam folder.
            </p>
            <p>
              For security reasons, we do not tell you whether an email address is registered or not.
            </p>
            <p>
              Once you have changed your password, you can sign in again from the home page.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-1.5 text-[11px] font-semibold text-slate-100 ring-1 ring-white/15 hover:bg-slate-800"
            >
              ← Back to home
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300" htmlFor="reset-email">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
                placeholder="you@example.com"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400 px-4 py-2.5 text-xs font-semibold text-white shadow-soft-xl hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'Sending reset link…' : 'Send reset link'}
            </button>

            <p className="text-[10px] text-slate-500">
              If you no longer have access to this email address, contact support so we can verify
              your identity before helping you regain access.
            </p>
          </form>
        )}
      </motion.div>
    </section>
  )
}

export default ForgotPasswordPage
