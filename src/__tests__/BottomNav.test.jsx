import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import BottomNav from '../components/ui/BottomNav'

let mockUnread = { count: 0 }
vi.mock('../context/UnreadContext', () => ({
  useUnread: () => mockUnread,
}))

let mockAuth = { user: null, profile: null }
vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockAuth,
}))

let route = '/'
function Wrapper({ children }) {
  return (
    <MemoryRouter initialEntries={[route]}>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  mockUnread = { count: 0 }
  route = '/'
  i18n.changeLanguage('fr')
})

test('guest sees Accueil, Recherche, and Connexion', () => {
  mockAuth = { user: null, profile: null }
  render(<BottomNav />, { wrapper: Wrapper })
  expect(screen.getByRole('link', { name: /accueil/i })).toHaveAttribute('href', '/')
  expect(screen.getByRole('link', { name: /rechercher/i })).toHaveAttribute('href', '/search')
  expect(screen.getByRole('link', { name: /connexion/i })).toHaveAttribute('href', '/login')
})

test('prestataire sees Accueil, Rechercher, Messages, Mon profil in order and no dashboard', () => {
  mockAuth = { user: { id: 'u1' }, profile: { role: 'prestataire' } }
  render(<BottomNav />, { wrapper: Wrapper })
  const links = screen.getAllByRole('link')
  expect(links.map(l => l.getAttribute('href'))).toEqual(['/', '/search', '/messages', '/mon-profil-presta'])
  expect(screen.queryByRole('link', { name: /tableau de bord/i })).toBeNull()
})

test('client sees the same four items with the client profile', () => {
  mockAuth = { user: { id: 'u2' }, profile: { role: 'client' } }
  render(<BottomNav />, { wrapper: Wrapper })
  expect(screen.getAllByRole('link').map(l => l.getAttribute('href'))).toEqual(['/', '/search', '/messages', '/mon-profil-client'])
})

test('user with a null profile (loading) sees only Accueil, Rechercher and two skeletons', () => {
  mockAuth = { user: { id: 'u1' }, profile: null }
  const { container } = render(<BottomNav />, { wrapper: Wrapper })
  expect(screen.getAllByRole('link').map(l => l.getAttribute('href'))).toEqual(['/', '/search'])
  expect(screen.queryByText(/connexion/i)).toBeNull()
  expect(screen.queryByText(/messages/i)).toBeNull()
  expect(screen.queryByText(/mon profil/i)).toBeNull()
  expect(container.querySelectorAll('.animate-pulse')).toHaveLength(2)
})

test('/messages/abc marks only Messages active', () => {
  route = '/messages/abc'
  mockAuth = { user: { id: 'u1' }, profile: { role: 'prestataire' } }
  render(<BottomNav />, { wrapper: Wrapper })
  const active = screen.getAllByRole('link').filter(l => l.className.includes('text-primary'))
  expect(active).toHaveLength(1)
  expect(active[0]).toHaveAttribute('href', '/messages')
})

test('Mon profil is active on its own route', () => {
  route = '/mon-profil-presta'
  mockAuth = { user: { id: 'u1' }, profile: { role: 'prestataire' } }
  render(<BottomNav />, { wrapper: Wrapper })
  expect(screen.getByRole('link', { name: /mon profil/i })).toHaveClass('text-primary')
  expect(screen.getByRole('link', { name: /accueil/i })).toHaveClass('text-muted')
})

test('client sees messages and client profile links', () => {
  mockAuth = { user: { id: 'u2' }, profile: { role: 'client' } }
  render(<BottomNav />, { wrapper: Wrapper })
  expect(screen.getByRole('link', { name: /messages/i })).toHaveAttribute('href', '/messages')
  expect(screen.getByRole('link', { name: /mon profil/i })).toHaveAttribute('href', '/mon-profil-client')
})

test('prestataire sees the unread badge inside the messages link only', () => {
  mockUnread = { count: 2 }
  mockAuth = { user: { id: 'u1' }, profile: { role: 'prestataire' } }
  render(<BottomNav />, { wrapper: Wrapper })
  expect(screen.getAllByText(/messages non lus/i)).toHaveLength(1)
  expect(within(screen.getByRole('link', { name: /messages/i })).getByText(/messages non lus : 2/i)).toHaveClass('sr-only')
})

test('client sees the unread badge inside the messages link only', () => {
  mockUnread = { count: 2 }
  mockAuth = { user: { id: 'u2' }, profile: { role: 'client' } }
  render(<BottomNav />, { wrapper: Wrapper })
  expect(screen.getAllByText(/messages non lus/i)).toHaveLength(1)
  expect(within(screen.getByRole('link', { name: /messages/i })).getByText(/messages non lus : 2/i)).toHaveClass('sr-only')
})

test('logged-out visitor sees no badge', () => {
  mockUnread = { count: 2 }
  mockAuth = { user: null, profile: null }
  render(<BottomNav />, { wrapper: Wrapper })
  expect(screen.queryByText(/messages non lus/i)).toBeNull()
})

test('count 0 shows no badge', () => {
  mockAuth = { user: { id: 'u2' }, profile: { role: 'client' } }
  render(<BottomNav />, { wrapper: Wrapper })
  expect(screen.queryByText(/messages non lus/i)).toBeNull()
})

test('active item has a solid primary pill behind the icon and a primary label', () => {
  mockAuth = { user: null, profile: null }
  render(<BottomNav />, { wrapper: Wrapper })
  const home = screen.getByRole('link', { name: /accueil/i })
  expect(home).toHaveClass('text-primary', 'font-bold')
  const pill = home.querySelector('span.bg-primary')
  expect(pill).toHaveClass('text-white', 'rounded-full')
  const search = screen.getByRole('link', { name: /rechercher/i })
  expect(search).toHaveClass('text-muted')
  expect(search.querySelector('span.bg-primary')).toBeNull()
})

test('while the session is still being restored, no Connexion item flashes', () => {
  mockAuth = { user: null, profile: null, loading: true }
  const { container } = render(<BottomNav />, { wrapper: Wrapper })
  expect(screen.queryByText(/connexion/i)).toBeNull()
  expect(container.querySelectorAll('.animate-pulse')).toHaveLength(2)
})
