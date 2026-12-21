import { useTranslation } from 'react-i18next'

export default function UnreadBadge({ count, className = '' }) {
  const { t } = useTranslation()
  if (!count || count <= 0) return null
  return (
    <span
      className={`inline-flex items-center justify-center min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-accent-dark text-white text-[10px] leading-none font-semibold ${className}`}
    >
      <span aria-hidden="true">{count > 9 ? '9+' : count}</span>
      <span className="sr-only">{t('nav.unread_messages', { count })}</span>
    </span>
  )
}
