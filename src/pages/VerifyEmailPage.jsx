import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { verifyEmailApi } from '../services/authApi.js'

function VerifyEmailPage() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''

  const [status, setStatus] = useState('idle') // idle | verifying | success | error
  const [message, setMessage] = useState('')

  useEffect(() => {
    const run = async () => {
      if (!token) {
        setStatus('error')
        setMessage('Verification link is missing or incomplete.')
        return
      }

      try {
        setStatus('verifying')
        const data = await verifyEmailApi({ token })
        setStatus('success')
        setMessage(data?.message || 'Your email has been verified.')
        toast.success('Email verified successfully')
      } catch (error) {
        setStatus('error')
        const msg = error?.message || 'Verification link is invalid or has expired.'
        setMessage(msg)
        toast.error(msg)
      }
    }

    run()
  }, [token])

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
            Account security
          </p>
          <h1 className="mt-1 font-display text-xl font-semibold tracking-tight text-slate-50">
            Verify your email address
          </h1>
          <p className="mt-1 text-[11px] text-slate-400">
            We are confirming that this email belongs to you so that we can send order updates and
            security alerts safely.
          </p>
        </header>

        {status === 'verifying' && (
          <p className="text-[11px] text-slate-300">We are verifying your email, please wait…</p>
        )}

        {status !== 'verifying' && (
          <div className="space-y-3 text-[11px] text-slate-300">
            {message && <p>{message}</p>}
            {status === 'success' && (
              <p>
                You can now continue browsing and placing orders. We will use this address for
                receipts and important notifications.
              </p>
            )}
            {status === 'error' && (
              <p>
                If this link has expired, sign in and request a new verification email from your
                account settings.
              </p>
            )}
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-1.5 text-[11px] font-semibold text-slate-100 ring-1 ring-white/15 hover:bg-slate-800"
            >
              ← Back to home
            </Link>
          </div>
        )}
      </motion.div>
    </section>
  )
}

export default VerifyEmailPage
