import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Star, MessageSquareText } from 'lucide-react'
import { supabase } from '../../supabaseClient'
import { formatShortDate } from '../../data/format'
import EmptyState from '../ui/EmptyState'

function Stars({ rating }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          data-filled={n <= rating ? 'true' : 'false'}
          className={`size-4 ${n <= rating ? 'fill-primary text-primary' : 'text-line'}`}
        />
      ))}
    </span>
  )
}

export default function ReviewsSection({ prestataireId }) {
  const { t, i18n } = useTranslation()
  const [reviews, setReviews] = useState([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    supabase
      .from('reviews')
      .select('id, rating, comment, created_at')
      .eq('prestataire_id', prestataireId)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data, error }) => {
        if (cancelled) return
        setReviews(error || !data ? [] : data)
        setLoaded(true)
      })
    return () => { cancelled = true }
  }, [prestataireId])

  const rated = reviews.filter((r) => Number.isFinite(r.rating) && r.rating >= 1 && r.rating <= 5)
  const avg = rated.length
    ? (rated.reduce((sum, r) => sum + r.rating, 0) / rated.length).toFixed(1)
    : null

  return (
    <section>
      <h2 className="font-display text-xl text-text mb-3">{t('profile.reviews_title')}</h2>
      {loaded && reviews.length === 0 && (
        <EmptyState icon={MessageSquareText} title={t('profile.no_reviews')} />
      )}
      {reviews.length > 0 && (
        <>
          <p className="text-sm text-muted mb-4">
            {avg !== null
              ? t('profile.reviews_summary', { avg, count: rated.length })
              : null}
          </p>
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li key={r.id} data-testid="review-item" className="rounded-card border border-line bg-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <Stars rating={r.rating} />
                  <time dateTime={r.created_at} className="text-xs text-muted">
                    {formatShortDate(r.created_at, i18n.language)}
                  </time>
                </div>
                {r.comment && <p className="text-text mt-2">{r.comment}</p>}
                <span className="block text-xs text-muted mt-2">{t('profile.review_author')}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
