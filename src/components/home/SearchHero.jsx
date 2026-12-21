import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Search, MapPin } from 'lucide-react'
import { WILAYAS } from '../../data/wilayas'
import { buildSearchPath } from '../../data/home'

export default function SearchHero() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [wilaya, setWilaya] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    navigate(buildSearchPath({ query, wilaya, labelOf: (key) => t(`categories.${key}`) }))
  }

  return (
    <div>
      <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-tight text-text max-w-[14ch]">
        {t('home.heading')}
      </h1>
      <form
        role="form"
        aria-label={t('home.heading')}
        onSubmit={handleSubmit}
        className="mt-5 max-w-xl"
      >
        <div className="flex items-center gap-1.5 rounded-full bg-surface border-[1.5px] border-line p-1.5 ps-5 shadow-lg focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
          <label htmlFor="home-search" className="sr-only">{t('home.search_placeholder')}</label>
          <input
            id="home-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('home.search_placeholder')}
            className="flex-1 min-w-0 min-h-12 bg-transparent text-[17px] text-text placeholder:text-muted outline-none"
          />
          <button
            type="submit"
            aria-label={t('search.submit')}
            className="flex-none size-12 rounded-full bg-primary text-white grid place-items-center hover:bg-primary-dark active:scale-95 transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-text"
          >
            <Search size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="relative mt-3.5 inline-flex items-center">
          <MapPin size={18} aria-hidden="true" className="pointer-events-none absolute start-4 text-primary" />
          <select
            aria-label={t('search.filter_wilaya')}
            value={wilaya}
            onChange={(e) => setWilaya(e.target.value)}
            className="min-h-11 ps-10 pe-4 rounded-full bg-surface border-[1.5px] border-line text-[15px] font-medium text-text focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-text"
          >
            <option value="">{t('search.all_wilayas')}</option>
            {WILAYAS.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
        </div>
      </form>
    </div>
  )
}
