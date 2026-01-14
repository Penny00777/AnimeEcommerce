import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext.jsx'
import {
  fetchAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from '../services/addressApi.js'

const SECTIONS = [
  { id: 'account', label: 'Account Information', to: '/account/profile' },
  { id: 'addresses', label: 'Address Book', to: '/account/profile/addresses' },
  { id: 'security', label: 'Security Settings', to: '/account/profile/security' },
  { id: 'orders', label: 'Orders', to: '/account/profile/orders' },
  { id: 'notifications', label: 'Notifications', to: '/account/profile/notifications' },
  { id: 'support', label: 'Help & Support', to: '/account/profile/support' },
  { id: 'feedback', label: 'Feedback', to: '/account/profile/feedback' },
]

function ProfileHubPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (!loading && !user) {
    navigate('/')
    return null
  }

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-6 lg:px-6 lg:pt-10">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-slate-400">
            Account
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
            Profile &amp; settings
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Manage your account details, addresses, security, orders and more from one place.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center rounded-full border border-white/15 bg-slate-950/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-rose-400/70 hover:text-rose-100 lg:hidden"
          onClick={() => setSidebarOpen((open) => !open)}
        >
          {sidebarOpen ? 'Hide menu' : 'Profile menu'}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[220px,1fr]">
        <aside
          className={`$${
            sidebarOpen ? 'block' : 'hidden'
          } lg:block rounded-2xl border border-white/10 bg-slate-950/80 p-2 text-[11px] text-slate-300`}
        >
          <nav className="flex flex-col gap-1">
            {SECTIONS.map((section) => (
              <NavLink
                key={section.id}
                to={section.to}
                end={section.id === 'account'}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3 py-2 font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-rose-500 text-white shadow-md shadow-rose-500/40'
                      : 'text-slate-300 hover:bg-white/5'
                  }`
                }
                onClick={() => setSidebarOpen(false)}
              >
                <span>{section.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="rounded-2xl border border-white/10 bg-slate-950/80 p-4 text-xs text-slate-200 shadow-soft-xl">
          <Outlet />
        </div>
      </div>
    </section>
  )
}

export default ProfileHubPage
