import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import MonProfil from '../pages/MonProfil'
import { supabase } from '../supabaseClient'

const state = vi.hoisted(() => ({ auth: {} }))

vi.mock('../context/AuthContext', () => ({ useAuth: () => state.auth }))
vi.mock('../components/profile/PrestaDashboardTab', () => ({
  default: () => <div>DASHBOARD-TAB</div>,
}))
vi.mock('../supabaseClient', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () => Promise.resolve({ data: null, error: null }),
          order: () => Promise.resolve({ data: [], error: null }),
        }),
      }),
    })),
  },
}))

function Loc() {
  const l = useLocation()
  return <div data-testid="loc">{l.pathname}{l.search}</div>
}

function setup(url, auth = {}) {
  state.auth = {
    user: { id: 'u', email: 'a@b.c' }, profile: { role: 'prestataire' },
    prestaProfileComplete: true, signOut: vi.fn(), ...auth,
  }
  return render(
    <MemoryRouter initialEntries={[url]}>
      <I18nextProvider i18n={i18n}>
        <MonProfil />
        <Loc />
      </I18nextProvider>
    </MemoryRouter>
  )
}

beforeEach(() => { i18n.changeLanguage('fr'); supabase.from.mockClear() })

test('?tab=account opens Mon compte', async () => {
  setup('/mon-profil-presta?tab=account')
  expect(await screen.findByRole('tab', { name: 'Mon Compte' })).toHaveAttribute('aria-selected', 'true')
})

test('unknown tab falls back to the dashboard', async () => {
  setup('/mon-profil-presta?tab=garbage')
  expect(await screen.findByText('DASHBOARD-TAB')).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: 'Tableau de bord' })).toHaveAttribute('aria-selected', 'true')
})

test('an incomplete profile always opens Configurer', async () => {
  setup('/mon-profil-presta?tab=dashboard', { prestaProfileComplete: false })
  expect(await screen.findByRole('tab', { name: 'Configurer mon profil' })).toHaveAttribute('aria-selected', 'true')
  expect(screen.queryByText('DASHBOARD-TAB')).toBeNull()
})

test('clicking a tab updates the URL', async () => {
  setup('/mon-profil-presta?tab=dashboard')
  fireEvent.click(await screen.findByRole('tab', { name: 'Mon Compte' }))
  expect(screen.getByTestId('loc')).toHaveTextContent('/mon-profil-presta?tab=account')
})

test('null then false ends on the profile tab and cleans the URL', async () => {
  const mk = (auth) => {
    state.auth = { user: { id: 'u', email: 'a@b.c' }, profile: { role: 'prestataire' }, signOut: vi.fn(), ...auth }
    return (
      <MemoryRouter initialEntries={['/mon-profil-presta?tab=dashboard']}>
        <I18nextProvider i18n={i18n}><MonProfil /><Loc /></I18nextProvider>
      </MemoryRouter>
    )
  }
  const { rerender } = render(mk({ prestaProfileComplete: null }))
  expect(screen.queryByText('DASHBOARD-TAB')).toBeNull()
  rerender(mk({ prestaProfileComplete: false }))
  expect(await screen.findByRole('tab', { name: 'Configurer mon profil' })).toHaveAttribute('aria-selected', 'true')
  expect(screen.queryByText('DASHBOARD-TAB')).toBeNull()
  await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent('?tab=profile'))
})

test('a client opening the page is redirected to /mon-profil-client', async () => {
  state.auth = { user: { id: 'u' }, profile: { role: 'client' }, prestaProfileComplete: true, signOut: vi.fn() }
  render(
    <MemoryRouter initialEntries={['/mon-profil-presta']}>
      <I18nextProvider i18n={i18n}>
        <Routes>
          <Route path="/mon-profil-presta" element={<MonProfil />} />
          <Route path="/mon-profil-client" element={<div>CLIENT-PAGE</div>} />
        </Routes>
      </I18nextProvider>
    </MemoryRouter>
  )
  expect(await screen.findByText('CLIENT-PAGE')).toBeInTheDocument()
  expect(supabase.from).not.toHaveBeenCalledWith('prestataire_profiles')
})

test('a prestataire without a profile row gets the new-profile form without error', async () => {
  setup('/mon-profil-presta?tab=profile', { prestaProfileComplete: false })
  expect(await screen.findByLabelText(/nom affiché/i)).toBeInTheDocument()
  expect(supabase.from).toHaveBeenCalledWith('prestataire_profiles')
})
