import { useState } from 'react'
import { Star } from 'lucide-react'

function getSizeClasses(size) {
  if (size === 'sm') return 'h-3.5 w-3.5'
  if (size === 'lg') return 'h-5 w-5'
  return 'h-4 w-4'
}

function RatingStars({
  value = 0,
  count = 0,
  onChange,
  disabled,
  size = 'md',
  showLabel = true,
  className = '',
  disabledReason = 'Log in to rate this product',
}) {
  const [hoverValue, setHoverValue] = useState(null)

  const effectiveDisabled = disabled || !onChange
  const displayValue = hoverValue ?? value ?? 0

  const sizeClasses = getSizeClasses(size)

  const handleClick = (next) => {
    if (effectiveDisabled) return
    onChange?.(next)
  }

  const handleMouseEnter = (next) => {
    if (effectiveDisabled) return
    setHoverValue(next)
  }

  const handleMouseLeave = () => {
    setHoverValue(null)
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-100 ${className}`}
      aria-label={
        showLabel
          ? `Rated ${value.toFixed(1)} out of 5 from ${count} rating${
              count === 1 ? '' : 's'
            }`
          : undefined
      }
      aria-disabled={effectiveDisabled}
      title={effectiveDisabled ? disabledReason : undefined}
    >
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, index) => {
          const starValue = index + 1
          const filled = starValue <= Math.round(displayValue)

          return (
            <button
              key={starValue}
              type="button"
              onClick={() => handleClick(starValue)}
              onMouseEnter={() => handleMouseEnter(starValue)}
              onMouseLeave={handleMouseLeave}
              className={`transition-colors ${
                effectiveDisabled ? 'cursor-default' : 'cursor-pointer hover:scale-105'
              }`}
            >
              <Star
                className={`${sizeClasses} ${
                  filled
                    ? 'fill-emerald-400 text-emerald-400'
                    : 'fill-transparent text-emerald-700'
                }`}
              />
            </button>
          )
        })}
      </div>
      {showLabel && (
        <div className="flex items-center gap-1">
          <span className="font-semibold">
            {Number.isFinite(value) ? value.toFixed(1) : '0.0'}
          </span>
          <span className="text-emerald-200/80">
            {count > 0 ? `(${count} rating${count === 1 ? '' : 's'})` : '(No ratings yet)'}
          </span>
        </div>
      )}
    </div>
  )
}

export default RatingStars
