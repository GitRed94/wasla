import { useTranslation } from 'react-i18next'

export default function UnreadBadge({ count, className = '' }) {
  const { t } = useTranslation()
  if (!count || count <= 0) return null
  return (
    <span
      role="status"
      aria-label={t('nav.unread_messages', { count })}
      className={`inline-flex items-center justify-center min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-red-600 text-white text-[10px] leading-none font-semibold ${className}`}
    >
      {count > 9 ? '9+' : count}
    </span>
  )
}
