import { useState } from 'react'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  className = '',
  textSize = 'text-sm',
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false)

  const baseInputClasses =
    'w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1 pr-10'
  const inputClasses = `${baseInputClasses} ${textSize} ${className}`.trim()

  return (
    <div className="relative">
      <input
        id={id}
        type={showPassword ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={inputClasses}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
        aria-label={showPassword ? 'Hide password' : 'Show password'}
      >
        {showPassword ? (
          <EyeSlashIcon className="h-5 w-5" />
        ) : (
          <EyeIcon className="h-5 w-5" />
        )}
      </button>
    </div>
  )
}

export default PasswordInput

