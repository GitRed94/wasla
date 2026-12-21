import { useTranslation } from 'react-i18next'
import { MapPin, BadgeCheck, Wrench } from 'lucide-react'
import TradeImage from '../home/TradeImage'
import CategoryIcon from '../ui/CategoryIcon'

export default function ProfileHero({ profile }) {
  const { t } = useTranslation()
  const name = profile.display_name ?? ''
  const categories = profile.categories ?? []
  const verified = profile.badge === 'verified' || profile.badge === 'trusted'
  const place = [profile.wilaya, profile.commune].filter(Boolean).join(' · ')

  return (
    <section>
      <div data-testid="profile-hero-image" data-category={categories[0] ?? 'none'} className="aspect-[16/7] overflow-hidden rounded-b-3xl lg:rounded-3xl bg-header">
        {categories[0]
            ? <TradeImage categoryKey={categories[0]} className="!aspect-auto h-full" />
            : (
              <div data-testid="hero-placeholder" className="h-full w-full flex items-center justify-center">
                <Wrench className="size-16 text-primary" aria-hidden="true" strokeWidth={1.5} />
              </div>
            )}
      </div>
      <div className="px-4 lg:px-0">
        <div
          data-testid="profile-avatar"
          className="-mt-12 size-24 rounded-full border-4 border-surface bg-header overflow-hidden flex items-center justify-center text-3xl font-display text-primary"
        >
          {profile.avatar_url
            ? <img src={profile.avatar_url} alt="" className="size-full object-cover" />
            : <span aria-hidden="true">{name.trim().charAt(0).toUpperCase()}</span>}
        </div>
        <h1 className="font-display text-2xl text-text truncate mt-3">{name}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm text-muted">
          {place && (
            <span className="inline-flex items-center gap-1 min-w-0">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{place}</span>
            </span>
          )}
          {verified && (
            <span data-testid="verified-pill" className="inline-flex items-center gap-1 rounded-full bg-ok-bg text-ok px-2.5 py-0.5 text-xs font-medium">
              <BadgeCheck className="size-4" aria-hidden="true" />
              {t('profile.badge_verified')}
            </span>
          )}
        </div>
        {(categories.length > 0 || profile.years_experience) && (
          <div className="flex flex-wrap items-center gap-2 mt-4">
            {categories.map((cat) => (
              <span key={cat} className="inline-flex items-center gap-1.5 rounded-full bg-header text-text text-sm ps-1 pe-3 py-1">
                <CategoryIcon categoryKey={cat} size="mini" className="size-6 object-contain" />
                {t(`categories.${cat}`)}
              </span>
            ))}
            {profile.years_experience ? (
              <span className="text-sm text-muted px-1">{t('profile.years_exp', { count: profile.years_experience })}</span>
            ) : null}
          </div>
        )}
        {profile.bio && <p className="text-text mt-5 leading-relaxed">{profile.bio}</p>}
      </div>
    </section>
  )
}
