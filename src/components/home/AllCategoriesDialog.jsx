import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { CATEGORIES, CATEGORY_CLUSTERS } from '../../data/categories'
import CategoryIcon from '../ui/CategoryIcon'

export default function AllCategoriesDialog({ open, onClose, returnFocusRef }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const closeRef = useRef(null)
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return undefined
    const returnTo = returnFocusRef?.current
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    function onKey(e) {
      if (e.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab') return
      const items = panelRef.current?.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      if (!items || items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || !panelRef.current.contains(document.activeElement))) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (document.activeElement === last || !panelRef.current.contains(document.activeElement))) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      returnTo?.focus()
    }
  }, [open, returnFocusRef])

  if (!open) return null

  function choose(key) {
    navigate(`/search?category=${key}`)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div
        data-testid="dialog-backdrop"
        onClick={onClose}
        className="absolute inset-0 bg-text/50"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="all-categories-title"
        className="relative flex flex-col w-full max-w-2xl max-h-[88dvh] bg-surface text-text rounded-t-[28px] sm:rounded-[28px] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 border-b border-line">
          <div>
            <h2 id="all-categories-title" className="font-display text-xl font-extrabold">
              {t('home.all_categories_title')} ({CATEGORIES.length})
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('home.close')}
            className="size-11 grid place-items-center rounded-full hover:bg-header focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-text"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-auto overscroll-contain px-5 pb-7">
          {CATEGORY_CLUSTERS.map((cluster) => (
            <div key={cluster.key}>
              <h3
                data-testid={`cluster-heading-${cluster.key}`}
                className="font-display text-[15px] font-extrabold text-primary mt-5 mb-2"
              >
                {t(`clusters.${cluster.key}`, { defaultValue: cluster.label })}
              </h3>
              <ul className="grid sm:grid-cols-2 gap-1">
                {CATEGORIES.filter((c) => c.cluster === cluster.key).map((c) => (
                  <li key={c.key}>
                    <button
                      type="button"
                      data-testid={`category-option-${c.key}`}
                      onClick={() => choose(c.key)}
                      className="w-full flex items-center gap-3 min-h-14 px-2 py-1.5 rounded-2xl font-semibold text-start hover:bg-header active:scale-[0.98] transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-text"
                    >
                      <span className="size-[52px] rounded-[15px] bg-header grid place-items-center flex-none overflow-hidden">
                        <CategoryIcon categoryKey={c.key} size="mini" className="size-11 object-contain text-primary" />
                      </span>
                      {t(`categories.${c.key}`)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
