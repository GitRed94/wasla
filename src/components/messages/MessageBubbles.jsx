import { useTranslation } from 'react-i18next'
import { formatShortDate, formatTime, dayKey } from '../../data/format'

export default function MessageBubbles({ messages, userId, lang }) {
  const { t } = useTranslation()
  const todayKey = dayKey(new Date().toISOString())
  const items = []
  let lastKey = null
  for (const msg of messages) {
    const key = dayKey(msg.created_at)
    if (key !== lastKey) {
      lastKey = key
      items.push(
        <div key={`day-${key}-${msg.id}`} data-testid="day-separator" className="flex justify-center py-1">
          <span className="rounded-full bg-header px-3 py-1 text-xs text-muted">
            {key === todayKey ? t('messages.today') : formatShortDate(msg.created_at, lang)}
          </span>
        </div>
      )
    }
    const isMe = msg.sender_id === userId
    items.push(
      <div
        key={msg.id}
        data-bubble
        className={`max-w-[75%] w-fit px-4 py-2 rounded-2xl text-sm ${
          isMe
            ? 'ms-auto bg-primary text-white rounded-ee-sm'
            : 'me-auto bg-surface border border-line text-text rounded-es-sm'
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{msg.content}</p>
        <p className={`mt-0.5 text-[11px] text-end ${isMe ? 'text-white/80' : 'text-muted'}`}>
          {formatTime(msg.created_at, lang)}
        </p>
      </div>
    )
  }
  return <>{items}</>
}
