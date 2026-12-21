import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import MonProfil from '../pages/MonProfil'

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
          single: () => Promise.resolve({ data: null, error: null }),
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

beforeEach(() => i18n.changeLanguage('fr'))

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
