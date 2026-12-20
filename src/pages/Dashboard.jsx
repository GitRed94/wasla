import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Eye } from 'lucide-react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'
import Card from '../components/ui/Card'
import UnreadBadge from '../components/ui/UnreadBadge'
import { useUnread } from '../context/UnreadContext'
import { sortConversations } from '../data/conversations'

function formatTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

export default function Dashboard() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [conversations, setConversations] = useState([])
  const [views, setViews] = useState(null)
  const [loading, setLoading] = useState(true)

  const { byConversation, version } = useUnread()
  const requestId = useRef(0)

  useEffect(() => {
    const id = ++requestId.current
    async function fetchData() {
      const [convsResult, profileResult] = await Promise.all([
        supabase
          .from('conversations')
          .select(`id, client_id, created_at, messages ( id, content, created_at, sender_id )`)
          .eq('prestataire_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('prestataire_profiles')
          .select('views')
          .eq('id', user.id)
          .single(),
      ])
      if (id !== requestId.current) return
      setConversations(convsResult.data ?? [])
      setViews(profileResult.data?.views ?? 0)
      setLoading(false)
    }
    fetchData()
    return () => { requestId.current++ }
  }, [user.id, version])

  function getLastMsg(msgs) {
    if (!msgs?.length) return null
    return [...msgs].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
  }

  if (loading) return <div className="p-8 text-center text-gray-400">{t('messages.loading')}</div>

  return (
    <main className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-text mb-1">{t('dashboard.title')}</h1>
      <p className="text-sm text-gray-500 mb-5">{t('dashboard.requests')}</p>

      {views !== null && (
        <div className="flex items-center gap-2 mb-5 bg-blue-50 rounded-card shadow-sm px-4 py-3">
          <Eye size={22} className="text-primary" />
          <div>
            <p className="text-sm font-medium text-primary">{t('dashboard.views_label')}</p>
            <p className="text-lg font-bold text-text">{t('dashboard.views', { count: views })}</p>
          </div>
        </div>
      )}

      {conversations.length === 0 ? (
        <p className="text-center text-gray-500 py-16">{t('dashboard.empty')}</p>
      ) : (
        <ul className="space-y-2">
          {sortConversations(conversations, byConversation).map(conv => {
            const lastMsg = getLastMsg(conv.messages)
            const unread = byConversation?.[conv.id] ?? 0
            return (
              <li key={conv.id}>
                <button onClick={() => navigate(`/messages/${conv.id}`)} className="w-full text-left active:scale-95 transition-transform">
                  <Card className="flex items-center gap-3 p-4 border border-gray-200 hover:border-primary hover:shadow-sm">
                    <div className="w-10 h-10 rounded-full bg-surface-muted flex items-center justify-center shrink-0 text-lg">👤</div>
                    <div className="min-w-0 flex-1">
                      <p className={`${unread > 0 ? 'font-semibold' : 'font-medium'} text-text truncate`}>{t('dashboard.client_label')}</p>
                      {lastMsg && <p className={`text-sm truncate ${unread > 0 ? 'font-semibold text-text' : 'text-gray-500'}`}>{lastMsg.content}</p>}
                    </div>
                    {unread > 0 && <UnreadBadge count={unread} className="ms-2 shrink-0" />}
                    {lastMsg && <span className="text-xs text-gray-400 shrink-0">{formatTime(lastMsg.created_at)}</span>}
                  </Card>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}
