import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

function AdminTopbar({ activeItem }) {
  const location = useLocation()
  const { user, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const title = activeItem?.label || 'Dashboard'
  const subtitle = location.pathname.replace('/admin', '').split('/').filter(Boolean).join(' / ')

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true)
      await logout()
    } finally {
      setIsLoggingOut(false)
    }
  }

  const initial = (user?.name || user?.email || 'U').charAt(0).toUpperCase()

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 text-slate-900 transition-colors duration-300 dark:border-slate-800 dark:bg-slate-950/95 dark:text-slate-50 lg:px-8">
      <div>
        <h1 className="text-sm font-semibold">{title}</h1>
        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
          {subtitle || 'Overview of your ecommerce performance'}
        </p>
      </div>
      <div className="flex items-center gap-3">
        {user && (
          <div className="flex items-center gap-2 text-xs">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-rose-500 via-fuchsia-500 to-sky-400 text-xs font-semibold text-white">
              {initial}
            </div>
            <div className="hidden text-right sm:block">
              <div className="font-medium">{user.name}</div>
              <div className="text-[10px] text-emerald-500 dark:text-emerald-400">{user.role}</div>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="rounded-full border border-slate-300 bg-white px-3 py-1 text-[11px] font-medium text-slate-700 hover:border-rose-400 hover:text-rose-600 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-rose-400 dark:hover:text-rose-100"
        >
          {isLoggingOut ? 'Logging out...' : 'Log out'}
        </button>
      </div>
    </header>
  )
}

export default AdminTopbar
