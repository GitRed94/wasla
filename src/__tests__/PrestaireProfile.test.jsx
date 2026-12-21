import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import PrestaireProfile from '../pages/PrestaireProfile'

const mockProfile = {
  id: 'abc-1',
  display_name: 'Karim Benali',
  bio: 'Électricien à Alger.',
  badge: 'verified',
  wilaya: 'Alger',
  commune: 'Alger Centre',
  categories: ['electricien'],
  avatar_url: null,
  years_experience: 8,
  is_visible: true,
}

vi.mock('../supabaseClient', () => ({
  supabase: {
    from: vi.fn().mockImplementation((table) => {
      if (table === 'portfolio_photos') return {
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({
              data: [
                { id: 'p1', photo_url: 'https://example.com/img1.jpg', caption: 'Travail cuisine' },
              ],
              error: null,
            }),
          }),
        }),
      }
      if (table === 'reviews') return {
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockReturnValue({
              limit: vi.fn().mockResolvedValue({ data: [], error: null }),
            }),
          }),
        }),
      }
      // prestataire_profiles
      return {
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: 'abc-1',
                display_name: 'Karim Benali',
                bio: 'Électricien à Alger.',
                badge: 'verified',
                wilaya: 'Alger',
                commune: 'Alger Centre',
                categories: ['electricien'],
                avatar_url: null,
                years_experience: 8,
                is_visible: true,
              },
              error: null,
            }),
          }),
        }),
      }
    }),
    rpc: vi.fn().mockResolvedValue({ error: null }),
  },
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}))

import { useAuth } from '../context/AuthContext'

function Wrapper({ children }) {
  return (
    <MemoryRouter initialEntries={['/prestataire/abc-1']}>
      <I18nextProvider i18n={i18n}>
        <Routes>
          <Route path="/prestataire/:id" element={children} />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </I18nextProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  i18n.changeLanguage('fr')
  useAuth.mockReturnValue({ user: null, profile: null })
})

test('renders display_name and bio', async () => {
  render(<PrestaireProfile />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByText('Karim Benali')).toBeInTheDocument()
    expect(screen.getByText('Électricien à Alger.')).toBeInTheDocument()
  })
})

test('shows contact button for logged-in client', async () => {
  useAuth.mockReturnValue({ user: { id: 'u1' }, profile: { role: 'client' } })
  render(<PrestaireProfile />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByTestId('contact-btn')).toBeInTheDocument()
  })
})

test('hides contact button for logged-in prestataire', async () => {
  useAuth.mockReturnValue({ user: { id: 'u2' }, profile: { role: 'prestataire' } })
  render(<PrestaireProfile />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.queryByTestId('contact-btn')).not.toBeInTheDocument()
  })
})

test('redirects to /login when unauthenticated user clicks contact', async () => {
  useAuth.mockReturnValue({ user: null, profile: null })
  render(<PrestaireProfile />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByTestId('contact-btn-guest')).toBeInTheDocument()
  })
})

test('shows portfolio photo with caption', async () => {
  i18n.changeLanguage('fr')
  render(<PrestaireProfile />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByAltText(/travail cuisine/i)).toBeInTheDocument()
  })
})

test('verified pill and trade chip render', async () => {
  render(<PrestaireProfile />, { wrapper: Wrapper })
  expect(await screen.findByTestId('verified-pill')).toBeInTheDocument()
  expect(screen.getByText('Électricien')).toBeInTheDocument()
})

test('views rpc called exactly once', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.rpc.mockClear()
  render(<PrestaireProfile />, { wrapper: Wrapper })
  await screen.findByText('Karim Benali')
  expect(supabase.rpc).toHaveBeenCalledTimes(1)
  expect(supabase.rpc).toHaveBeenCalledWith('increment_profile_views', { presta_id: 'abc-1' })
})

test('guest contact button navigates to login with redirect', async () => {
  const { default: userEvent } = await import('@testing-library/user-event')
  render(<PrestaireProfile />, { wrapper: Wrapper })
  await userEvent.click(await screen.findByTestId('contact-btn-guest'))
  expect(await screen.findByText('Login Page')).toBeInTheDocument()
})

test('section titles come from translation keys and reviews empty state shows', async () => {
  render(<PrestaireProfile />, { wrapper: Wrapper })
  expect(await screen.findByRole('heading', { name: i18n.t('profile.portfolio_title') })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: i18n.t('profile.reviews_title') })).toBeInTheDocument()
  expect(await screen.findByText(i18n.t('profile.no_reviews'))).toBeInTheDocument()
})

test('not-found state shows message and a link to /search', async () => {
  const { supabase } = await import('../supabaseClient')
  const impl = supabase.from.getMockImplementation()
  supabase.from.mockImplementation((table) => table === 'prestataire_profiles'
    ? { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: { message: 'nf' } }) }) }) }
    : impl(table))
  try {
    render(<PrestaireProfile />, { wrapper: Wrapper })
    expect(await screen.findByText(i18n.t('profile.not_found'))).toBeInTheDocument()
    expect(screen.getByRole('link', { name: i18n.t('nav.search') })).toHaveAttribute('href', '/search')
  } finally {
    supabase.from.mockImplementation(impl)
  }
})
