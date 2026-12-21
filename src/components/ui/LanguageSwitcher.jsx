import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Globe } from 'lucide-react'

const LANGS = [
  { code: 'fr', short: 'FR', label: 'Français' },
  { code: 'ar', short: 'AR', label: 'العربية' },
  { code: 'en', short: 'EN', label: 'English' },
]

export default function LanguageSwitcher({ className = '' }) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)

  const current = LANGS.find(l => i18n.language?.startsWith(l.code)) || LANGS[0]

  function changeLanguage(code) {
    i18n.changeLanguage(code)
    document.documentElement.setAttribute('dir', code === 'ar' ? 'rtl' : 'ltr')
    document.documentElement.setAttribute('lang', code)
  }

  function select(code) {
    changeLanguage(code)
    setOpen(false)
    buttonRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return undefined
    function onPointerDown(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
    }
  }, [open])

  function onKeyDown(e) {
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      setOpen(false)
      buttonRef.current?.focus()
    }
  }

  return (
    <div ref={rootRef} className={`relative shrink-0 ${className}`} onKeyDown={onKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={t('lang.menu_label')}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-3 text-sm font-semibold text-primary transition-colors hover:bg-header focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Globe size={18} aria-hidden="true" />
        <span>{current.short}</span>
      </button>
      {open && (
        <div
          role="menu"
          aria-label={t('lang.menu_label')}
          className="absolute end-0 top-full z-50 mt-2 min-w-40 rounded-xl border border-line bg-white py-1 shadow-lg"
        >
          {LANGS.map(({ code, label }) => {
            const checked = code === current.code
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                onClick={() => select(code)}
                className="flex min-h-11 w-full items-center justify-between gap-3 px-4 text-start text-sm text-text hover:bg-header focus-visible:bg-header focus-visible:outline-none"
              >
                <span>{label}</span>
                {checked && <Check size={18} className="text-primary" aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
