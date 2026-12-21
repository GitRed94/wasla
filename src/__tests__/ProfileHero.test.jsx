import { render, screen } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import i18n from '../i18n'
import ProfileHero from '../components/profile/ProfileHero'

const base = {
  display_name: 'Karim Benali', wilaya: 'Alger', commune: 'Alger Centre',
  categories: ['electricien'], badge: 'verified', avatar_url: null, years_experience: 8, bio: 'Bio ici',
}
const r = (p) => render(<I18nextProvider i18n={i18n}><ProfileHero profile={{ ...base, ...p }} /></I18nextProvider>)

beforeEach(() => i18n.changeLanguage('fr'))

test('shows name, location, chips, experience and bio', () => {
  r({})
  expect(screen.getByRole('heading', { level: 1, name: 'Karim Benali' })).toBeInTheDocument()
  expect(screen.getByText(/Alger Centre/)).toBeInTheDocument()
  expect(screen.getByText('Électricien')).toBeInTheDocument()
  expect(screen.getByText(/8 an/)).toBeInTheDocument()
  expect(screen.getByText('Bio ici')).toBeInTheDocument()
})

test('verified pill only for verified and trusted', () => {
  const { unmount } = r({ badge: 'verified' })
  expect(screen.getByTestId('verified-pill')).toBeInTheDocument()
  unmount()
  const t2 = r({ badge: 'trusted' })
  expect(screen.getByTestId('verified-pill')).toBeInTheDocument()
  t2.unmount()
  const t3 = r({ badge: 'unverified' })
  expect(screen.queryByTestId('verified-pill')).not.toBeInTheDocument()
  t3.unmount()
  r({ badge: null })
  expect(screen.queryByTestId('verified-pill')).not.toBeInTheDocument()
})

test('initial letter avatar without avatar_url, image with it', () => {
  const { unmount } = r({})
  expect(screen.getByTestId('profile-avatar')).toHaveTextContent('K')
  unmount()
  r({ avatar_url: 'https://x.test/a.jpg' })
  expect(screen.getByTestId('profile-avatar').querySelector('img')).toHaveAttribute('src', 'https://x.test/a.jpg')
})

test('renders with no categories, bio, or experience', () => {
  r({ categories: [], bio: null, years_experience: null })
  expect(screen.getByTestId('profile-hero-image')).toBeInTheDocument()
  expect(screen.queryByText('Bio ici')).not.toBeInTheDocument()
})

test('hero band has a trade image slot for the first category', () => {
  r({})
  expect(screen.getByTestId('profile-hero-image')).toBeInTheDocument()
})
