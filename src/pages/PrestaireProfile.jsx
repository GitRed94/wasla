import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, SearchX } from 'lucide-react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'
import ContactSheet from '../components/ui/ContactSheet'
import EmptyState from '../components/ui/EmptyState'
import Skeleton from '../components/ui/Skeleton'
import ProfileHero from '../components/profile/ProfileHero'
import PortfolioGrid from '../components/profile/PortfolioGrid'
import ReviewsSection from '../components/profile/ReviewsSection'
import ContactBar from '../components/profile/ContactBar'

export default function PrestaireProfile() {
  const { t } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, profile: authProfile } = useAuth()

  const [profile, setProfile] = useState(null)
  const [portfolioPhotos, setPortfolioPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [contactOpen, setContactOpen] = useState(false)

  const handleContactClose = useCallback(() => setContactOpen(false), [])

  useEffect(() => {
    async function fetchProfile() {
      const [profileResult, photosResult] = await Promise.all([
        supabase.from('prestataire_profiles').select('*').eq('id', id).single(),
        supabase.from('portfolio_photos').select('*').eq('prestataire_id', id).order('created_at'),
      ])
      if (!profileResult.error) setProfile(profileResult.data)
      setPortfolioPhotos(photosResult.data ?? [])
      setLoading(false)
      supabase.rpc('increment_profile_views', { presta_id: id })
    }
    fetchProfile()
  }, [id])

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto pb-8" aria-busy="true" aria-label={t('profile.loading')}>
        <Skeleton className="aspect-[16/7] w-full rounded-b-3xl" />
        <div className="px-4">
          <Skeleton className="-mt-12 size-24 rounded-full border-4 border-surface" />
          <Skeleton className="h-8 w-2/3 mt-3" />
          <Skeleton className="h-4 w-1/3 mt-3" />
        </div>
      </main>
    )
  }

  if (!profile) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-8">
        <EmptyState icon={SearchX} title={t('profile.not_found')} action={{ label: t('nav.search'), to: '/search' }} />
      </main>
    )
  }

  const role = !user ? 'guest' : authProfile?.role

  return (
    <main className="max-w-5xl mx-auto pb-40 lg:px-4 lg:py-6">
      <div className="px-4 pt-3 lg:px-0 lg:pt-0">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 min-h-11 text-sm text-muted hover:text-text"
        >
          <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" /> {t('common.back')}
        </button>
      </div>

      <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-8 lg:items-start">
        <div className="space-y-8">
          <ProfileHero profile={profile} />
          <div className="px-4 lg:px-0 space-y-8">
            <PortfolioGrid photos={portfolioPhotos} />
            <ReviewsSection prestataireId={id} />
          </div>
        </div>
        <ContactBar
          role={role}
          onContact={() => setContactOpen(true)}
          onGuestContact={() => navigate(`/login?redirect=/prestataire/${id}`)}
        />
      </div>

      <ContactSheet open={contactOpen} onClose={handleContactClose} prestaireId={id} prestaireName={profile.display_name} />
    </main>
  )
}
