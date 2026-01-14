const STATUS_STYLES = {
  pending_payment: 'bg-amber-500/15 text-amber-300 ring-amber-400/40',
  paid: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/40',
  processing: 'bg-sky-500/15 text-sky-300 ring-sky-400/40',
  shipped: 'bg-sky-500/15 text-sky-300 ring-sky-400/40',
  delivered: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/40',
  completed: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/40',
  cancelled: 'bg-rose-500/15 text-rose-200 ring-rose-400/40',
  returned: 'bg-rose-500/15 text-rose-200 ring-rose-400/40',
  refunded: 'bg-violet-500/15 text-violet-200 ring-violet-400/40',
}

function StatusBadge({ value }) {
  if (!value) return null
  const key = String(value).toLowerCase()
  const classes = STATUS_STYLES[key] || 'bg-slate-700/60 text-slate-200 ring-slate-500/40'
  const label = key.replace(/_/g, ' ')

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${classes}`}
    >
      {label}
    </span>
  )
}

export default StatusBadge
