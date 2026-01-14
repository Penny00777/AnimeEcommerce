import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext.jsx'
import { 
  UserCircleIcon, 
  ShoppingBagIcon, 
  ArrowRightOnRectangleIcon 
} from '@heroicons/react/24/outline'

function ProfileSheet({ open, onClose }) {
  const { user, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true)
      await logout()
      toast.success('Logged out')
      onClose()
    } catch (error) {
      const message = error?.message || 'Failed to log out'
      toast.error(message)
    } finally {
      setIsLoggingOut(false)
    }
  }

  const initial = (user?.name || user?.email || 'U').charAt(0).toUpperCase()

  return (
    <AnimatePresence>
      {open && user && (
        <motion.div
          key="profile-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -32, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-950/95 p-6 text-slate-100 shadow-soft-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full from-rose-500 via-fuchsia-500 to-sky-400 text-sm font-semibold text-white">
                  {initial}
                </div>
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-slate-50">{user.name}</p>
                  <p className="text-[11px] text-slate-400">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-medium text-slate-400 hover:text-rose-300"
              >
                Close
              </button>
            </div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  onClose()
                  navigate('/account/profile')
                }}
                className="flex w-full items-center gap-3 rounded-xl bg-slate-900/50 px-4 py-3 text-left text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800/80"
              >
                <UserCircleIcon className="h-5 w-5 text-slate-400" />
                <span>Profile / Account settings</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose()
                  navigate('/account/orders')
                }}
                className="flex w-full items-center gap-3 rounded-xl bg-slate-900/50 px-4 py-3 text-left text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800/80"
              >
                <ShoppingBagIcon className="h-5 w-5 text-slate-400" />
                <span>View my orders</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex w-full items-center gap-3 rounded-xl bg-slate-900/50 px-4 py-3 text-left text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800/80 disabled:opacity-60"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5 text-slate-400" />
                <span>{isLoggingOut ? 'Logging out...' : 'Log out'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default ProfileSheet
