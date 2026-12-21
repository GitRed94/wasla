import { forwardRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { MAIN_CATEGORY_KEYS, getOtherCategories } from '../../data/home'
import { iconPaths } from '../../data/categoryIcons'
import CategoryIcon from '../ui/CategoryIcon'

const TILE_BASE =
  'relative overflow-hidden isolate flex items-start min-h-44 md:min-h-49 p-4 max-[359px]:p-3 rounded-[26px] border shadow-md text-start transition-transform duration-200 active:scale-[0.97] hover:shadow-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-text motion-reduce:transition-none motion-reduce:active:scale-100'
const TILE = `${TILE_BASE} bg-surface border-line text-text`
const TILE_OTHER = `${TILE_BASE} flex-col bg-header border-primary/20 text-primary`
const IMG_SIZES = '(min-width: 768px) 128px, 108px'

const CategoryTiles = forwardRef(function CategoryTiles({ onOpenAll }, otherRef) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const others = getOtherCategories()
  const mosaic = others.filter((c) => iconPaths(c.key)).slice(0, 4)

  return (
    <section aria-labelledby="explore-title">
      <h2 id="explore-title" className="font-display text-2xl sm:text-3xl font-extrabold text-text mb-5">
        {t('home.explore')}
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {MAIN_CATEGORY_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            data-testid={`category-card-${key}`}
            onClick={() => navigate(`/search?category=${key}`)}
            className={TILE}
          >
            <span className="relative z-10 font-display font-extrabold text-[17px] max-[359px]:text-[15px] leading-tight max-w-[70%] max-[359px]:max-w-[85%]">
              {t(`categories.${key}`)}
            </span>
            <CategoryIcon
              categoryKey={key}
              size="tile"
              sizes={IMG_SIZES}
              width={108}
              height={108}
              className="absolute end-1.5 bottom-1.5 size-27 max-[359px]:size-18 md:size-32 object-contain"
            />
          </button>
        ))}
        <button
          ref={otherRef}
          type="button"
          data-testid="category-card-other"
          aria-haspopup="dialog"
          onClick={onOpenAll}
          className={TILE_OTHER}
        >
          <span className="relative z-10 font-display font-extrabold text-[17px] max-[359px]:text-[15px] leading-tight text-primary">
            {t('home.other')}
          </span>
          <span className="relative z-10 mt-1 text-[13px] max-[359px]:text-xs font-medium text-primary">
            {t('home.other_count', { count: others.length })}
          </span>
          <span
            className="absolute start-4 bottom-4 max-[359px]:start-3 max-[359px]:bottom-3 z-10 grid size-8 place-items-center rounded-full bg-primary text-white"
            aria-hidden="true"
          >
            <ArrowRight className="size-4.5 rtl:rotate-180" aria-hidden="true" />
          </span>
          <span className="absolute end-1.5 bottom-1.5 grid grid-cols-2" aria-hidden="true">
            {mosaic.map((c) => (
              <CategoryIcon key={c.key} categoryKey={c.key} size="mini" className="size-[50px] max-[419px]:size-[42px] max-[359px]:size-9 object-contain" />
            ))}
          </span>
        </button>
      </div>
    </section>
  )
})

export default CategoryTiles
