import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import PasswordInput from '../PasswordInput.jsx'

function AuthSheet({ mode, onClose, onSwitch }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isSignup = mode === 'signup'
  const { login: loginWithAuth, signup: signupWithAuth } = useAuth()

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!email || !password || (isSignup && !name)) {
      toast.error('Please fill in all required fields')
      return
    }
    if (isSignup && password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    try {
      setIsSubmitting(true)
      if (isSignup) {
        await signupWithAuth({ name, email, password })
        toast.success('Account created successfully')
      } else {
        await loginWithAuth({ email, password })
        toast.success('Logged in successfully')
      }
      onClose()
    } catch (error) {
      const message = error?.message || 'Authentication failed'
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          key="auth-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-950/95 p-6 text-slate-100 shadow-soft-xl dark:bg-slate-950/95"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold tracking-tight">
                  {isSignup ? 'Create your account' : 'Welcome back'}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {isSignup
                    ? 'Join the forge to track orders and save your favourite drops.'
                    : 'Sign in to access your collections and checkout faster.'}
                </p>
              </div>
              <button
                type="button"
                className="text-xs font-medium text-slate-400 hover:text-rose-300"
                onClick={onClose}
              >
                Esc
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              {isSignup && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300" htmlFor="name">
                    Display name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
                    placeholder="e.g. ShrineBuilder"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
                  placeholder="you@example.com"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300" htmlFor="password">
                  Password
                </label>
                <PasswordInput
                  id="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  textSize="text-sm"
                />
              </div>

              {isSignup && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300" htmlFor="confirmPassword">
                    Confirm password
                  </label>
                  <PasswordInput
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Repeat your password"
                    textSize="text-sm"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 flex w-full items-center justify-center rounded-full bg-rose-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600 disabled:opacity-60"
              >
                {isSubmitting
                  ? isSignup
                    ? 'Creating account...'
                    : 'Signing in...'
                  : isSignup
                    ? 'Sign up'
                    : 'Log in'}
              </button>
            </form>

            <div className="mt-4 text-center text-[11px] text-slate-400">
              {isSignup ? (
                <button
                  type="button"
                  className="font-medium text-rose-300 hover:text-rose-200"
                  onClick={() => onSwitch('login')}
                >
                  Already have an account? Log in
                </button>
              ) : (
                <div className="space-y-1">
                  <button
                    type="button"
                    className="block w-full font-medium text-rose-300 hover:text-rose-200"
                    onClick={() => onSwitch('signup')}
                  >
                    New here? Create an account
                  </button>
                  <Link
                    to="/forgot-password"
                    className="block w-full text-[11px] text-slate-400 hover:text-sky-300"
                    onClick={onClose}
                  >
                    Forgot your password?
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default AuthSheet
