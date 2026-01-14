import { useEffect, useRef, useState } from 'react'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { searchProductsLive } from '../services/productApi.js'
import useDebouncedValue from '../hooks/useDebouncedValue.js'

function highlightMatch(text, query) {
  if (!query) return text

  const lower = text.toLowerCase()
  const lowerQuery = query.toLowerCase()
  const index = lower.indexOf(lowerQuery)

  if (index === -1) return text

  const before = text.slice(0, index)
  const match = text.slice(index, index + query.length)
  const after = text.slice(index + query.length)

  return (
    <>
      {before}
      <span className="font-semibold text-rose-300 dark:text-rose-300">{match}</span>
      {after}
    </>
  )
}

function SearchAutocomplete({
  onNavigateToSearch,
  onNavigateToProduct,
  placeholder = 'Search products...',
  variant = 'desktop',
}) {
  const [value, setValue] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  const debouncedValue = useDebouncedValue(value, 300)

  useEffect(() => {
    if (!debouncedValue.trim()) {
      setSuggestions([])
      setError('')
      setLoading(false)
      setIsOpen(false)
      return
    }

    let cancelled = false

    async function run() {
      try {
        setLoading(true)
        setError('')
        const data = await searchProductsLive(debouncedValue.trim())
        if (!cancelled) {
          const list = Array.isArray(data?.products) ? data.products : []
          setSuggestions(list)
          setIsOpen(true)
          setActiveIndex(-1)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to search products')
          setSuggestions([])
          setIsOpen(true)
          setActiveIndex(-1)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    run()

    return () => {
      cancelled = true
    }
  }, [debouncedValue])

  useEffect(() => {
    function handleClickOutside(event) {
      if (!containerRef.current) return
      if (!containerRef.current.contains(event.target)) {
        setIsOpen(false)
        setActiveIndex(-1)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleChange = (event) => {
    const next = event.target.value
    setValue(next)
    setIsOpen(Boolean(next.trim()))
    setActiveIndex(-1)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const term = value.trim()
    if (!term) return
    onNavigateToSearch?.(term)
    setIsOpen(false)
    setActiveIndex(-1)
  }

  const handleSelect = (item) => {
    if (!item) return
    onNavigateToProduct?.(item._id)
    setIsOpen(false)
    setActiveIndex(-1)
  }

  const handleKeyDown = (event) => {
    if (!isOpen && event.key !== 'Enter') return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!suggestions.length) return
      setActiveIndex((prev) => (prev + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!suggestions.length) return
      setActiveIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length)
    } else if (event.key === 'Enter') {
      if (activeIndex >= 0 && activeIndex < suggestions.length) {
        event.preventDefault()
        handleSelect(suggestions[activeIndex])
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      setActiveIndex(-1)
      inputRef.current?.blur()
    }
  }

  const wrapperClasses =
    variant === 'desktop'
      ? 'flex w-full items-center gap-2.5 rounded-full border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm shadow-inner shadow-black/40 focus-within:border-rose-500/70 focus-within:ring-1 focus-within:ring-rose-500/40'
      : 'flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/80 px-3 py-2.5 text-sm shadow-inner shadow-black/40 focus-within:border-rose-500/70 focus-within:ring-1 focus-within:ring-rose-500/40'

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="w-full">
        <div className={wrapperClasses}>
          <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
          <input
            ref={inputRef}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
        </div>
      </form>

      {isOpen && value.trim() && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-slate-800/80 bg-slate-950/95 text-xs text-slate-100 shadow-soft-xl">
          {loading ? (
            <div className="space-y-2 p-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-8 animate-pulse rounded-xl bg-slate-800/80"
                />
              ))}
            </div>
          ) : error ? (
            <div className="p-3 text-[11px] text-rose-300">{error}</div>
          ) : suggestions.length === 0 ? (
            <div className="p-3 text-[11px] text-slate-400">No products found.</div>
          ) : (
            <ul className="divide-y divide-slate-800/80">
              {suggestions.map((item, index) => {
                const isActive = index === activeIndex
                const imageUrl = item.thumbnail || item.imageUrl || ''
                const hasImage = imageUrl && imageUrl.trim()
                return (
                  <li key={item._id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item)}
                      className={`flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors ${
                        isActive ? 'bg-slate-800/90' : 'hover:bg-slate-900/80'
                      }`}
                    >
                      <div className="flex-shrink-0 relative">
                        {hasImage ? (
                          <img
                            src={imageUrl}
                            alt={item.name}
                            className="h-10 w-10 rounded-md object-cover border border-slate-700/50"
                            loading="lazy"
                            onError={(e) => {
                              e.target.style.display = 'none'
                              const placeholder = e.target.parentElement?.querySelector('.image-placeholder')
                              if (placeholder) placeholder.classList.remove('hidden')
                            }}
                          />
                        ) : null}
                        <div
                          className={`image-placeholder h-10 w-10 rounded-md bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-700/50 flex items-center justify-center ${
                            hasImage ? 'absolute inset-0 hidden' : ''
                          }`}
                        >
                          <span className="text-[10px] font-semibold text-slate-400">
                            {(item.name || '?').charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-slate-50">
                          {highlightMatch(item.name || '', value.trim())}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-400">
                          {[item.brand, item.category].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <div className="flex flex-shrink-0 flex-col items-end gap-0.5">
                        {typeof item.price === 'number' && (
                          <span className="text-[11px] font-semibold text-emerald-400">
                            Rs {item.price.toFixed(2)}
                          </span>
                        )}
                        {typeof item.averageRating === 'number' && item.ratingCount > 0 && (
                          <span className="text-[10px] text-slate-400">
                            {item.averageRating.toFixed(1)} ({item.ratingCount})
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export default SearchAutocomplete
