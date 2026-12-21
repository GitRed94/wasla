import { useTranslation } from 'react-i18next'
import { Images } from 'lucide-react'
import EmptyState from '../ui/EmptyState'

export default function PortfolioGrid({ photos }) {
  const { t } = useTranslation()
  return (
    <section>
      <h2 className="font-display text-xl text-text mb-3">{t('profile.portfolio_title')}</h2>
      {photos.length === 0 ? (
        <EmptyState icon={Images} title={t('profile.no_portfolio')} />
      ) : (
        <>
          <p className="text-xs text-muted mb-3">{t('portfolio.disclaimer')}</p>
          <div className="grid grid-cols-2 gap-3">
            {photos.map((photo) => (
              <div key={photo.id} className="rounded-card overflow-hidden border border-line bg-surface">
                <img src={photo.photo_url} alt={photo.caption ?? ''} loading="lazy" className="w-full h-36 object-cover" />
                {photo.caption && <p className="text-xs text-muted px-2 py-1 truncate">{photo.caption}</p>}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
