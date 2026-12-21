import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronRight, MessageSquare } from 'lucide-react'
import { supabase } from '../../supabaseClient'
import { useAuth } from '../../context/AuthContext'
import { useUnread } from '../../context/UnreadContext'
import { useConversations } from '../../hooks/useConversations'
import { computeCompleteness } from '../../data/profileCompleteness'
import ConversationRow from '../messages/ConversationRow'
import EmptyState from '../ui/EmptyState'

function StatCard({ label, value, children }) {
  return (
    <div className="rounded-card bg-surface border border-line p-4">
      <p className="font-display text-2xl text-text">{value}</p>
      <p className="text-xs text-muted mt-1">{label}</p>
      {children}
    </div>
  )
}

export default function PrestaDashboardTab({ onGoToProfile }) {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { count: unreadCount } = useUnread()
  const { rows } = useConversations()
  const [profile, setProfile] = useState(null)
  const [photoCount, setPhotoCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [profileResult, photosResult] = await Promise.all([
        supabase
          .from('prestataire_profiles')
          .select('views, bio, categories, wilaya, avatar_url')
          .eq('id', user.id)
          .maybeSingle(),
        supabase
          .from('portfolio_photos')
          .select('id', { count: 'exact', head: true })
          .eq('prestataire_id', user.id),
      ])
      if (cancelled) return
      setProfile(profileResult.data ?? {})
      setPhotoCount(photosResult.count ?? 0)
    }
    load()
    return () => { cancelled = true }
  }, [user.id])

  const { percent, missing } = computeCompleteness({ ...(profile ?? {}), photoCount })
  const views = profile?.views ?? 0

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <StatCard label={t('dashboard.views_label')} value={views} />
        <StatCard label={t('dashboard.unread_label')} value={unreadCount} />
        <StatCard label={t('dashboard.completeness_label')} value={`${percent} %`}>
          <div
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('dashboard.completeness_label')}
            className="mt-2 h-1.5 rounded-full bg-surface-muted overflow-hidden"
          >
            <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
          </div>
        </StatCard>
      </div>

      {profile && missing.length > 0 && (
        <div className="rounded-card bg-header p-4">
          <h2 className="font-display text-lg text-text">{t('dashboard.complete_title')}</h2>
          <ul className="mt-2 list-disc ps-5 text-sm text-text space-y-1">
            {missing.map(key => <li key={key}>{t(`dashboard.missing_${key}`)}</li>)}
          </ul>
          <button
            type="button"
            onClick={onGoToProfile}
            className="mt-4 inline-flex items-center justify-center min-h-11 px-6 rounded-full bg-primary text-white font-medium hover:bg-primary-dark transition-colors"
          >
            {t('dashboard.complete_action')}
          </button>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg text-text">{t('dashboard.latest_title')}</h2>
          {rows.length > 0 && (
            <Link to="/messages" className="inline-flex items-center gap-1 min-h-11 text-sm font-medium text-primary">
              {t('dashboard.see_all')}
              <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          )}
        </div>
        {rows.length === 0 ? (
          <EmptyState icon={MessageSquare} title={t('dashboard.empty')} />
        ) : (
          <div className="space-y-2">
            {rows.slice(0, 3).map(row => (
              <ConversationRow
                key={row.id}
                row={row}
                lang={i18n.language}
                onOpen={id => navigate(`/messages/${id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
