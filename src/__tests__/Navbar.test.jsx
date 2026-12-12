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

let mockAuth
vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockAuth,
}))

function Wrapper({ children }) {
  return (
    <MemoryRouter>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  i18n.changeLanguage('fr')
  mockNavigate.mockClear()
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
