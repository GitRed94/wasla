import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import Messages from '../pages/Messages'

const state = vi.hoisted(() => ({
  convs: [],
  unread: { count: 0, byConversation: {}, version: 0, refresh: () => {} },
}))

vi.mock('../context/UnreadContext', () => ({
  useUnread: () => state.unread,
}))

vi.mock('../supabaseClient', () => {
  const mockOrder = vi.fn().mockImplementation(() => Promise.resolve({ data: state.convs, error: null }))
  const mockEq = vi.fn().mockReturnValue({ order: mockOrder })
  const mockSelect = vi.fn().mockReturnValue({ eq: mockEq })
  return { supabase: { from: vi.fn().mockReturnValue({ select: mockSelect }) } }
})

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'u-1' } }),
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

function Wrapper({ children }) {
  return (
    <MemoryRouter initialEntries={['/messages']}>
      <I18nextProvider i18n={i18n}>
        <Routes>
          <Route path="/messages" element={children} />
        </Routes>
      </I18nextProvider>
    </MemoryRouter>
  )
}

const baseConvs = () => [
  {
    id: 'conv-1',
    prestataire_id: 'p-1',
    created_at: '2026-06-24T09:00:00Z',
    prestataire_profiles: { display_name: 'Karim Benali', avatar_url: null },
    messages: [
      { id: 'm-1', content: "Bonjour, j'ai besoin de vous.", created_at: '2026-06-24T09:05:00Z', sender_id: 'u-1' },
    ],
  },
]

beforeEach(() => {
  i18n.changeLanguage('fr')
  mockNavigate.mockClear()
  state.convs = baseConvs()
  state.unread = { count: 0, byConversation: {}, version: 0, refresh: () => {} }
})

test('shows conversation list with prestataire name and last message', async () => {
  render(<Messages />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByText('Karim Benali')).toBeInTheDocument()
    expect(screen.getByText(/Bonjour, j'ai besoin de vous/i)).toBeInTheDocument()
  })
})

test('shows empty state when no conversations', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.from.mockReturnValueOnce({
    select: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data: [], error: null }),
      }),
    }),
  })
  render(<Messages />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByText(/Aucune conversation/i)).toBeInTheDocument()
  })
})

test('clicking a conversation navigates to /messages/:id', async () => {
  render(<Messages />, { wrapper: Wrapper })
  await waitFor(() => screen.getByText('Karim Benali'))
  fireEvent.click(screen.getByText('Karim Benali'))
  expect(mockNavigate).toHaveBeenCalledWith('/messages/conv-1')
})

test('unread row shows the pill and emphasised text; read row does not', async () => {
  state.convs = [
    ...baseConvs(),
    { id: 'conv-2', prestataire_id: 'p-2', created_at: '2026-06-25T09:00:00Z',
      prestataire_profiles: { display_name: 'Sara Amrani', avatar_url: null },
      messages: [{ id: 'm-2', content: 'Message déjà lu', created_at: '2026-06-25T09:05:00Z', sender_id: 'p-2' }] },
  ]
  state.unread = { ...state.unread, byConversation: { 'conv-1': 2 } }
  render(<Messages />, { wrapper: Wrapper })
  const name = await screen.findByText('Karim Benali')
  expect(name).toHaveClass('font-semibold')
  expect(screen.getByText(/Bonjour, j'ai besoin de vous/i)).toHaveClass('font-semibold', 'text-text')
  expect(screen.getByText('2')).toHaveAttribute('aria-hidden', 'true')
  expect(screen.getByText('Messages non lus : 2')).toHaveClass('sr-only')
  expect(screen.getByText('Sara Amrani')).not.toHaveClass('font-semibold')
  expect(screen.getByText('Message déjà lu')).toHaveClass('text-gray-500')
  expect(screen.getAllByText(/non lus/)).toHaveLength(1)
})

test('rows are ordered unread first', async () => {
  state.convs = [
    { id: 'conv-2', prestataire_id: 'p-2', created_at: '2026-06-25T09:00:00Z',
      prestataire_profiles: { display_name: 'Sara Amrani', avatar_url: null },
      messages: [{ id: 'm-2', content: 'Récent lu', created_at: '2026-06-25T09:05:00Z', sender_id: 'p-2' }] },
    ...baseConvs(),
  ]
  state.unread = { ...state.unread, byConversation: { 'conv-1': 1 } }
  render(<Messages />, { wrapper: Wrapper })
  await screen.findByText('Karim Benali')
  const items = screen.getAllByRole('listitem')
  expect(items[0]).toHaveTextContent('Karim Benali')
  expect(items[1]).toHaveTextContent('Sara Amrani')
})

test('a version change refetches and shows the new last message', async () => {
  const { rerender } = render(<Messages />, { wrapper: Wrapper })
  await screen.findByText(/Bonjour, j'ai besoin de vous/i)
  state.convs = [{
    ...baseConvs()[0],
    messages: [
      ...baseConvs()[0].messages,
      { id: 'm-9', content: 'Nouveau message live', created_at: '2026-06-24T10:00:00Z', sender_id: 'p-1' },
    ],
  }]
  state.unread = { ...state.unread, version: 1 }
  rerender(<Messages />)
  expect(await screen.findByText(/Nouveau message live/i)).toBeInTheDocument()
  expect(screen.queryByText(/chargement/i)).toBeNull()
})
