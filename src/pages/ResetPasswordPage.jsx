import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { resetPasswordApi } from '../services/authApi.js'
import PasswordInput from '../components/PasswordInput.jsx'

function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!token) {
      toast.error('Reset link is missing or invalid')
      return
    }

    if (!password || !confirmPassword) {
      toast.error('Enter and confirm your new password')
      return
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    const strongPassword = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/
    if (!strongPassword.test(password)) {
      toast.error('Use at least 8 characters with both letters and numbers')
      return
    }

    try {
      setSubmitting(true)
      await resetPasswordApi({ token, password })
      setDone(true)
      toast.success('Password updated, you can sign in again')
    } catch (error) {
      const message = error?.message || 'Unable to reset password'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  const goToLogin = () => {
    navigate('/')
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
            Choose a new password
          </h1>
          <p className="mt-1 text-[11px] text-slate-400">
            For your security this link only works once and expires shortly after it was sent.
          </p>
        </header>

        {!token ? (
          <div className="space-y-3 text-[11px] text-slate-300">
            <p>
              This password reset link is missing or has been opened incorrectly. Make sure you
              copied the full address from your email.
            </p>
            <p>
              You can request a fresh link from the{' '}
              <Link to="/forgot-password" className="text-sky-300 hover:text-sky-200">
                Forgot password
              </Link>{' '}
              page.
            </p>
          </div>
        ) : done ? (
          <div className="space-y-3 text-[11px] text-slate-300">
            <p>Your password has been updated successfully.</p>
            <p>You can now sign in again with your new password.</p>
            <button
              type="button"
              onClick={goToLogin}
              className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-1.5 text-[11px] font-semibold text-slate-100 ring-1 ring-white/15 hover:bg-slate-800"
            >
              Go to home
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300" htmlFor="new-password">
                New password
              </label>
              <PasswordInput
                id="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters, letters and numbers"
                textSize="text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300" htmlFor="confirm-new-password">
                Confirm new password
              </label>
              <PasswordInput
                id="confirm-new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repeat your new password"
                textSize="text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400 px-4 py-2.5 text-xs font-semibold text-white shadow-soft-xl hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'Updating password…' : 'Update password'}
            </button>
          </form>
        )}
      </motion.div>
    </section>
  )
}

export default ResetPasswordPage
