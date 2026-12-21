import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MessageCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useConversations } from '../hooks/useConversations'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import ConversationRow from '../components/messages/ConversationRow'

export default function Messages() {
  const { t, i18n } = useTranslation()
  const { profile } = useAuth()
  const navigate = useNavigate()
  const { rows, loading } = useConversations()
  const role = profile?.role
  const emptyText = role === 'prestataire' ? t('messages.empty_presta')
    : role === 'client' ? t('messages.empty_client')
    : t('messages.empty')

  return (
    <main className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="font-display text-2xl text-text mb-4">{t('messages.title')}</h1>

      {loading ? (
        <div className="space-y-2" aria-busy="true">
          {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-14" />)}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={MessageCircle}
          title={t('messages.empty_title')}
          text={emptyText}
          action={role !== 'client' ? undefined : { label: t('messages.empty_client_action'), to: '/search' }}
        />
      ) : (
        <ul className="space-y-2">
          {rows.map(row => (
            <li key={row.id}>
              <ConversationRow row={row} lang={i18n.language} onOpen={id => navigate(`/messages/${id}`)} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
