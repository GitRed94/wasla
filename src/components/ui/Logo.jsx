import { useTranslation } from 'react-i18next'

export default function Logo({ className = '', showName = true }) {
  const { t } = useTranslation()
  return (
    <span className={`inline-flex items-center gap-2 text-primary ${className}`}>
      <span dir="ltr" className="inline-flex shrink-0">
        <svg
          viewBox="0 0 48 48"
          width="32"
          height="32"
          fill="currentColor"
          stroke="currentColor"
          aria-hidden="true"
        >
          <circle cx="7" cy="9" r="4.4" stroke="none" />
          <path
            d="M7 10C9 24 11 38 17 38S21 14 24 14 29 38 35 38 38.5 25 40.5 19.5"
            fill="none"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="41.5" cy="12" r="4.2" fill="none" strokeWidth="3.2" />
        </svg>
      </span>
      {showName && <span className="font-display text-xl font-extrabold">{t('app_name')}</span>}
    </span>
  )
}
