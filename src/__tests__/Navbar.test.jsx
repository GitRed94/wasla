import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import Navbar from '../components/layout/Navbar'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

let mockUnread = { count: 0 }
vi.mock('../context/UnreadContext', () => ({
  useUnread: () => mockUnread,
}))

let mockAuth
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
  i18n.changeLanguage('fr')
  mockNavigate.mockClear()
  route = '/'
  mockUnread = { count: 0 }
  mockAuth = { user: { id: 'u1' }, profile: { role: 'client' }, signOut: vi.fn().mockResolvedValue() }
})

test('logged-in user sees a sign-out button in the mobile header', () => {
  render(<Navbar />, { wrapper: Wrapper })
  const header = screen.getByTestId('mobile-header')
  expect(within(header).getByRole('button', { name: 'Déconnexion' })).toBeInTheDocument()
})

test('clicking it calls signOut and navigates home', async () => {
  render(<Navbar />, { wrapper: Wrapper })
  const header = screen.getByTestId('mobile-header')
  await userEvent.click(within(header).getByRole('button', { name: 'Déconnexion' }))
  expect(mockAuth.signOut).toHaveBeenCalledTimes(1)
  expect(mockNavigate).toHaveBeenCalledWith('/')
})

test('logged-out visitor sees no sign-out button', () => {
  mockAuth = { user: null, profile: null, signOut: vi.fn() }
  render(<Navbar />, { wrapper: Wrapper })
  const header = screen.getByTestId('mobile-header')
  expect(within(header).queryByRole('button', { name: 'Déconnexion' })).toBeNull()
})

function desktopNav() {
  return document.querySelector('nav.hidden')
}

test('desktop: client sees the badge inside the messages link only', () => {
  mockUnread = { count: 3 }
  render(<Navbar />, { wrapper: Wrapper })
  const nav = within(desktopNav())
  expect(nav.getAllByText(/messages non lus/i)).toHaveLength(1)
  const link = nav.getByRole('link', { name: /messages/i })
  expect(link).toHaveAttribute('href', '/messages')
  expect(within(link).getByText(/messages non lus : 3/i)).toHaveClass('sr-only')
})

test('desktop: prestataire sees the badge inside the messages link only', () => {
  mockUnread = { count: 3 }
  mockAuth = { user: { id: 'u1' }, profile: { role: 'prestataire' }, signOut: vi.fn() }
  render(<Navbar />, { wrapper: Wrapper })
  const nav = within(desktopNav())
  expect(nav.getAllByText(/messages non lus/i)).toHaveLength(1)
  expect(within(nav.getByRole('link', { name: /messages/i })).getByText(/messages non lus : 3/i)).toHaveClass('sr-only')
  expect(nav.queryByRole('link', { name: /tableau de bord/i })).toBeNull()
})

test('desktop: logged user order is Rechercher, Messages, Mon profil, then logout', () => {
  mockAuth = { user: { id: 'u1' }, profile: { role: 'prestataire' }, signOut: vi.fn() }
  render(<Navbar />, { wrapper: Wrapper })
  const nav = desktopNav()
  const hrefs = within(nav).getAllByRole('link').map(l => l.getAttribute('href')).filter(h => h !== '/')
  expect(hrefs).toEqual(['/search', '/messages', '/mon-profil-presta'])
  const logout = within(nav).getByRole('button', { name: /déconnexion/i })
  const last = within(nav).getByRole('link', { name: /mon profil/i })
  expect(last.compareDocumentPosition(logout) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test('desktop: active link is underlined and highlighted', () => {
  route = '/messages/abc'
  render(<Navbar />, { wrapper: Wrapper })
  const link = within(desktopNav()).getByRole('link', { name: /messages/i })
  expect(link).toHaveClass('text-primary', 'font-semibold', 'border-b-2', 'border-primary')
  expect(within(desktopNav()).getByRole('link', { name: /mon profil/i })).not.toHaveClass('border-primary')
})

test('desktop: loading profile shows no role links and no Connexion', () => {
  mockAuth = { user: { id: 'u1' }, profile: null, signOut: vi.fn() }
  render(<Navbar />, { wrapper: Wrapper })
  const nav = within(desktopNav())
  expect(nav.queryByRole('link', { name: /messages/i })).toBeNull()
  expect(nav.queryByRole('link', { name: /mon profil/i })).toBeNull()
  expect(nav.queryByRole('link', { name: /connexion/i })).toBeNull()
  expect(nav.getByRole('link', { name: /rechercher/i })).toBeInTheDocument()
})

test('desktop: no badge when logged out or count is 0', () => {
  mockUnread = { count: 3 }
  mockAuth = { user: null, profile: null, signOut: vi.fn() }
  const { unmount } = render(<Navbar />, { wrapper: Wrapper })
  expect(within(desktopNav()).queryByText(/messages non lus/i)).toBeNull()
  unmount()
  mockUnread = { count: 0 }
  mockAuth = { user: { id: 'u1' }, profile: { role: 'client' }, signOut: vi.fn() }
  render(<Navbar />, { wrapper: Wrapper })
  expect(within(desktopNav()).queryByText(/messages non lus/i)).toBeNull()
})

test('headers use the tinted header background and show the logo linking home', () => {
  mockAuth = { user: null, profile: null, signOut: vi.fn() }
  const { container } = render(<Navbar />, { wrapper: Wrapper })
  const header = screen.getByTestId('mobile-header')
  expect(header).toHaveClass('bg-header')
  expect(container.querySelector('nav.bg-header')).not.toBeNull()
  expect(within(header).getByRole('link', { name: /wasla/i })).toHaveAttribute('href', '/')
})

test('guest sees the Connexion pill in the mobile header', () => {
  mockAuth = { user: null, profile: null, signOut: vi.fn() }
  render(<Navbar />, { wrapper: Wrapper })
  const header = screen.getByTestId('mobile-header')
  const login = within(header).getByRole('link', { name: /connexion/i })
  expect(login).toHaveAttribute('href', '/login')
  expect(login).toHaveClass('border-primary', 'rounded-full')
})

test('logged-in mobile header has no Connexion link', () => {
  render(<Navbar />, { wrapper: Wrapper })
  expect(within(screen.getByTestId('mobile-header')).queryByRole('link', { name: /connexion/i })).toBeNull()
})

test('while the session is being restored, neither header shows Connexion', () => {
  mockAuth = { user: null, profile: null, loading: true, signOut: vi.fn() }
  render(<Navbar />, { wrapper: Wrapper })
  expect(screen.queryByRole('link', { name: /connexion/i })).toBeNull()
  expect(screen.queryByRole('link', { name: /s'inscrire/i })).toBeNull()
})
