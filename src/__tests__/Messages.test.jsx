import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import Messages from '../pages/Messages'

const state = vi.hoisted(() => ({ value: { rows: [], loading: false, error: false }, role: 'client', profileNull: false }))
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u-1' }, profile: state.profileNull ? null : { role: state.role } }) }))
vi.mock('../hooks/useConversations', () => ({ useConversations: () => state.value }))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

function Wrapper({ children }) {
  return (
    <MemoryRouter initialEntries={['/messages']}>
      <I18nextProvider i18n={i18n}>
        <Routes><Route path="/messages" element={children} /></Routes>
      </I18nextProvider>
    </MemoryRouter>
  )
}

const row = (o) => ({ id: 'c1', otherName: 'Karim Benali', categoryKey: null, avatarUrl: null, preview: 'Bonjour', lastAt: '2026-06-24T09:05:00Z', unread: 0, role: 'client', ...o })

beforeEach(() => {
  i18n.changeLanguage('fr')
  mockNavigate.mockClear()
  state.role = 'client'
  state.profileNull = false
  state.value = { rows: [], loading: false, error: false }
})

test('client: rows with names, previews, unread pill, order kept', () => {
  state.value.rows = [
    row({ id: 'c1', unread: 2 }),
    row({ id: 'c2', otherName: 'Sara Amrani', preview: 'Déjà lu' }),
  ]
  render(<Messages />, { wrapper: Wrapper })
  const items = screen.getAllByRole('listitem')
  expect(items[0]).toHaveTextContent('Karim Benali')
  expect(items[1]).toHaveTextContent('Sara Amrani')
  expect(screen.getByText('Bonjour')).toBeInTheDocument()
  expect(screen.getAllByText(/non lus/)).toHaveLength(1)
})

test('prestataire: generic Client label without name, first name when given', () => {
  state.value.rows = [
    row({ id: 'c1', otherName: null, role: 'prestataire' }),
    row({ id: 'c2', otherName: 'Amine', role: 'prestataire' }),
  ]
  render(<Messages />, { wrapper: Wrapper })
  expect(screen.getByText('Client')).toBeInTheDocument()
  expect(screen.getByText('Amine')).toBeInTheDocument()
  expect(screen.queryByText(/null|undefined/)).toBeNull()
})

test('empty state for client has the search action', () => {
  render(<Messages />, { wrapper: Wrapper })
  expect(screen.getByText(i18n.t('messages.empty_title'))).toBeInTheDocument()
  expect(screen.getByRole('link', { name: i18n.t('messages.empty_client_action') })).toHaveAttribute('href', '/search')
})

test('empty state for prestataire has no action', () => {
  state.role = 'prestataire'
  render(<Messages />, { wrapper: Wrapper })
  expect(screen.getByText(i18n.t('messages.empty_presta'))).toBeInTheDocument()
  expect(screen.queryByRole('link')).toBeNull()
})

test('loading shows skeleton rows, no empty state', () => {
  state.value = { rows: [], loading: true, error: false }
  const { container } = render(<Messages />, { wrapper: Wrapper })
  expect(container.querySelectorAll('.animate-pulse')).toHaveLength(4)
  expect(screen.queryByText(i18n.t('messages.empty_title'))).toBeNull()
})

test('click navigates to /messages/:id', () => {
  state.value.rows = [row({})]
  render(<Messages />, { wrapper: Wrapper })
  fireEvent.click(screen.getByText('Karim Benali'))
  expect(mockNavigate).toHaveBeenCalledWith('/messages/c1')
})

test('dates follow the active language (ar has no Latin month)', async () => {
  await i18n.changeLanguage('ar')
  state.value.rows = [row({ lastAt: '2020-03-05T09:05:00Z' })]
  render(<Messages />, { wrapper: Wrapper })
  const item = screen.getByRole('listitem')
  expect(item.textContent).not.toMatch(/Mar|Jan|Feb|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/i)
  await i18n.changeLanguage('fr')
})

test('empty state with a profile still loading: neutral text, no search action, no presta text', () => {
  state.profileNull = true
  render(<Messages />, { wrapper: Wrapper })
  expect(screen.getByText(i18n.t('messages.empty'))).toBeInTheDocument()
  expect(screen.queryByRole('link')).toBeNull()
  expect(screen.queryByText(i18n.t('messages.empty_presta'))).toBeNull()
  expect(screen.queryByText(i18n.t('messages.empty_client'))).toBeNull()
})
