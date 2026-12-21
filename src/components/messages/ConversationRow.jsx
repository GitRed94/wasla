import { useTranslation } from 'react-i18next'
import CategoryIcon from '../ui/CategoryIcon'
import UnreadBadge from '../ui/UnreadBadge'
import { formatRelative } from '../../data/format'

export default function ConversationRow({ row, lang, onOpen }) {
  const { t } = useTranslation()
  const name = row.otherName
    || (row.role === 'prestataire' ? t('dashboard.client_label') : t('messages.unknown_provider'))
  const unread = row.unread > 0
  const initial = Array.from(name.trim())[0]?.toUpperCase() ?? ''

  return (
    <button
      type="button"
      onClick={() => onOpen(row.id)}
      className="w-full min-h-14 flex items-center gap-3 px-4 py-2 rounded-card bg-surface border border-line text-start hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors"
    >
      <div className="size-11 rounded-full bg-header flex items-center justify-center shrink-0 overflow-hidden text-primary font-display">
        {row.avatarUrl ? (
          <img src={row.avatarUrl} alt="" className="size-full object-cover" />
        ) : row.categoryKey ? (
          <CategoryIcon categoryKey={row.categoryKey} size="mini" className="size-9 object-contain" />
        ) : (
          <span aria-hidden="true">{initial}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className={`${unread ? 'font-semibold' : 'font-medium'} text-text truncate`}>{name}</p>
        {row.preview && (
          <p className={`text-sm truncate ${unread ? 'font-semibold text-text' : 'text-muted'}`}>{row.preview}</p>
        )}
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="text-xs text-muted">{formatRelative(row.lastAt, lang)}</span>
        {unread && <UnreadBadge count={row.unread} />}
      </div>
    </button>
  )
}
