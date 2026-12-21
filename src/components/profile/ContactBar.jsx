import { useTranslation } from 'react-i18next'
import Button from '../ui/Button'

export default function ContactBar({ role, onContact, onGuestContact }) {
  const { t } = useTranslation()
  if (role === 'prestataire') return null
  const guest = role !== 'client'
  return (
    <div className="fixed bottom-16 sm:bottom-0 inset-x-0 z-30 bg-surface border-t border-line px-4 py-3 lg:static lg:z-auto lg:border lg:rounded-card lg:p-4 lg:sticky lg:top-6">
      <Button
        data-testid={guest ? 'contact-btn-guest' : 'contact-btn'}
        onClick={guest ? onGuestContact : onContact}
        className="min-h-11"
      >
        {t('profile.contact_btn')}
      </Button>
    </div>
  )
}
