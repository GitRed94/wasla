import { useEffect, useRef } from 'react'

export default function Tabs({ items, active, onChange }) {
  const activeRef = useRef(null)

  useEffect(() => {
    const el = activeRef.current
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ inline: 'center', block: 'nearest' })
    }
  }, [active])

  return (
    <div role="tablist" className="flex gap-2 overflow-x-auto pb-1 mb-6 [scrollbar-width:none]">
      {items.map(item => {
        const isActive = item.key === active
        return (
          <button
            key={item.key}
            ref={isActive ? activeRef : null}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.key)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors ${
              isActive
                ? 'bg-primary text-white'
                : 'bg-surface-muted text-muted hover:text-text'
            }`}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
