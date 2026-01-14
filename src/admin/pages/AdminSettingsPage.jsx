import { useState } from 'react'

function AdminSettingsPage() {
  const [maintenance, setMaintenance] = useState(false)

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-sm">
        <h2 className="mb-2 text-sm font-semibold text-slate-50">Store status</h2>
        <div className="flex items-center justify-between text-xs">
          <div>
            <p className="text-slate-200">Maintenance mode</p>
            <p className="text-[11px] text-slate-400">
              Toggle this while you deploy major changes. (UI-only demo toggle.)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMaintenance((value) => !value)}
            className={`rounded-full px-4 py-1.5 text-[11px] font-semibold shadow-soft-xl ${
              maintenance
                ? 'bg-amber-500 text-slate-900'
                : 'bg-slate-800 text-slate-100'
            }`}
          >
            {maintenance ? 'Disable maintenance' : 'Enable maintenance'}
          </button>
        </div>
      </section>
    </div>
  )
}

export default AdminSettingsPage
