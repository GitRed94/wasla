import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MapPin, BadgeCheck, ChevronRight } from 'lucide-react'
import { supabase } from '../../supabaseClient'
import Skeleton from '../ui/Skeleton'
import TradeImage from './TradeImage'

const visibility = (i) => (i >= 3 ? 'hidden lg:block' : '')

export default function PopularProviders() {
  const { t } = useTranslation()
  const [rows, setRows] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    supabase
      .from('prestataire_profiles')
      .select('id, display_name, badge, wilaya, categories, views')
      .eq('is_visible', true)
      .order('views', { ascending: false })
      .limit(6)
      .then(({ data, error }) => {
        if (!active) return
        setRows(error || !data ? [] : data)
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setRows([])
        setLoading(false)
      })
    return () => { active = false }
  }, [])

  if (!loading && (!rows || rows.length === 0)) return null

  return (
    <section className="px-4 py-8 max-w-6xl mx-auto" aria-labelledby="popular-title">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 id="popular-title" className="font-display text-xl font-bold text-text">
          {t('home.popular_title')}
        </h2>
        <Link
          to="/search"
          className="inline-flex items-center gap-1 min-h-11 text-sm font-semibold text-primary hover:text-primary-dark focus-visible:outline-2 focus-visible:outline-primary rounded"
        >
          {t('home.see_all')}
          <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {loading
          ? [0, 1, 2].map((i) => <Skeleton key={i} className="aspect-[4/3] w-full" />)
          : rows.map((p, i) => {
              const key = p.categories?.[0]
              const verified = p.badge === 'verified' || p.badge === 'trusted'
              return (
                <Link
                  key={p.id}
                  to={`/prestataire/${p.id}`}
                  className={`${visibility(i)} bg-surface border border-line rounded-card overflow-hidden hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary`}
                >
                  <TradeImage categoryKey={key} />
                  <div className="p-3">
                    <h3 className="font-display font-semibold text-text">
                      {key ? t(`categories.${key}`, { defaultValue: t('home.generic_trade') }) : t('home.generic_trade')}
                    </h3>
                    <div className="mt-1 flex items-center justify-between gap-2 text-sm">
                      {p.wilaya && (
                        <span className="inline-flex items-center gap-1 text-muted">
                          <MapPin className="w-4 h-4" aria-hidden="true" />
                          {p.wilaya}
                        </span>
                      )}
                      {verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-ok-bg text-ok px-2 py-0.5 text-xs font-semibold">
                          <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          {t('home.verified')}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              )
            })}
      </div>
    </section>
  )
}
