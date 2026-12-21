import { useTranslation } from 'react-i18next'
import CategoryIcon from '../ui/CategoryIcon'

// Set to a real photo URL to replace the placeholder illustration.
export const AMBIANCE_PHOTO = null

export default function AmbianceImage({ className = '' }) {
  const { t } = useTranslation()
  const caption = t('home.ambiance_caption')

  return (
    <div
      data-testid="ambiance-image"
      className={`relative aspect-[4/3] lg:aspect-video overflow-hidden rounded-3xl bg-header shadow-lg ${className}`}
    >
      {AMBIANCE_PHOTO ? (
        <img src={AMBIANCE_PHOTO} alt={caption} className="size-full object-cover" />
      ) : (
        <div className="size-full grid grid-cols-3 items-center justify-items-center p-6 pb-14" aria-hidden="true">
          <CategoryIcon categoryKey="plombier" size="tile" loading="lazy" sizes="(min-width: 1024px) 128px, 30vw" className="w-full max-w-32 object-contain" />
          <CategoryIcon categoryKey="peintre" size="tile" loading="lazy" sizes="(min-width: 1024px) 128px, 30vw" className="w-full max-w-32 object-contain -translate-y-3" />
          <CategoryIcon categoryKey="electricien" size="tile" loading="lazy" sizes="(min-width: 1024px) 128px, 30vw" className="w-full max-w-32 object-contain" />
        </div>
      )}
      <span className="absolute start-3.5 bottom-3.5 rounded-full bg-surface px-4 py-2 font-display text-sm font-bold text-text shadow-md">
        {caption}
      </span>
    </div>
  )
}
