import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Squares2X2Icon,
  CubeIcon,
  ShoppingBagIcon,
  UsersIcon,
  ChartBarIcon,
  MapPinIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline'
import AdminTopbar from '../components/AdminTopbar.jsx'

const navItems = [
  { key: 'dashboard', label: 'Dashboard', href: '/admin', icon: Squares2X2Icon },
  { key: 'products', label: 'Products', href: '/admin/products', icon: CubeIcon },
  { key: 'orders', label: 'Orders', href: '/admin/orders', icon: ShoppingBagIcon },
  { key: 'users', label: 'Users', href: '/admin/users', icon: UsersIcon },
  { key: 'analytics', label: 'Analytics', href: '/admin/analytics', icon: ChartBarIcon },
  { key: 'addresses', label: 'Addresses', href: '/admin/addresses', icon: MapPinIcon },
  { key: 'settings', label: 'Settings', href: '/admin/settings', icon: Cog6ToothIcon },
]

function AdminLayout() {
  const location = useLocation()
  const activeItem = navItems.find((item) =>
    item.href === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(item.href),
  )

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-50">
      <aside className="hidden w-64 border-r border-slate-200 bg-white/95 px-4 py-6 transition-colors duration-300 dark:border-slate-800 dark:bg-slate-950/95 lg:block">
        <div className="mb-8 flex items-center gap-2 px-2 text-sm font-semibold tracking-tight">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-500 via-fuchsia-500 to-sky-400 text-xs font-bold text-white">
            ADM
          </div>
          <div className="leading-tight">
            <div className="text-slate-900 dark:text-slate-50">Anime Admin</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Ecommerce control center</div>
          </div>
        </div>

        <nav className="space-y-1 text-sm">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.key}
                to={item.href}
                end={item.href === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-3 py-2 transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-slate-50 shadow-[0_0_0_1px_rgba(248,113,113,0.55)]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900/80 dark:hover:text-slate-100'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <AdminTopbar activeItem={activeItem} />
        <main className="flex-1 bg-slate-50 px-4 pb-8 pt-4 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-50 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
