import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import Dashboard from '../pages/Dashboard'

const state = vi.hoisted(() => ({
  convs: [],
  unread: { count: 0, byConversation: {}, version: 0, refresh: () => {} },
}))

vi.mock('../context/UnreadContext', () => ({
  useUnread: () => state.unread,
}))

vi.mock('../supabaseClient', () => {
  const mockOrder = vi.fn().mockImplementation(() => Promise.resolve({ data: state.convs, error: null }))
  const mockConvEq = vi.fn().mockReturnValue({ order: mockOrder })
  const mockConvSelect = vi.fn().mockReturnValue({ eq: mockConvEq })

  const mockProfileSingle = vi.fn().mockResolvedValue({ data: { views: 42 }, error: null })
  const mockProfileEq = vi.fn().mockReturnValue({ single: mockProfileSingle })
  const mockProfileSelect = vi.fn().mockReturnValue({ eq: mockProfileEq })

  const mockSubscribe = vi.fn().mockReturnValue({ unsubscribe: vi.fn() })
  const mockOn = vi.fn()
  const mockChannel = vi.fn().mockReturnValue({ on: mockOn, subscribe: mockSubscribe })
  mockOn.mockReturnValue({ on: mockOn, subscribe: mockSubscribe })

  return {
    supabase: {
      from: vi.fn().mockImplementation((table) => {
        if (table === 'prestataire_profiles') return { select: mockProfileSelect }
        return { select: mockConvSelect }
      }),
      channel: mockChannel,
      removeChannel: vi.fn(),
    },
  }
})

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'p-1' } }),
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

function Wrapper({ children }) {
  return (
    <MemoryRouter initialEntries={['/dashboard']}>
      <I18nextProvider i18n={i18n}>
        <Routes>
          <Route path="/dashboard" element={children} />
        </Routes>
      </I18nextProvider>
    </MemoryRouter>
  )
}

const baseConvs = () => [
  {
    id: 'conv-1',
    client_id: 'c-1',
    created_at: '2026-06-24T09:00:00Z',
    messages: [
      { id: 'm-1', content: 'Bonjour, robinet cassé.', created_at: '2026-06-24T09:05:00Z', sender_id: 'c-1' },
    ],
  },
]

beforeEach(async () => {
  i18n.changeLanguage('fr')
  mockNavigate.mockClear()
  state.convs = baseConvs()
  state.unread = { count: 0, byConversation: {}, version: 0, refresh: () => {} }
  const { supabase } = await import('../supabaseClient')
  supabase.channel.mockClear()
})

test('shows conversation requests with last message preview', async () => {
  render(<Dashboard />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByText(/robinet cassé/i)).toBeInTheDocument()
  })
})

test('shows empty state when no requests', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.from.mockReturnValueOnce({
    select: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data: [], error: null }),
      }),
    }),
  })
  render(<Dashboard />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByText(/Aucune demande/i)).toBeInTheDocument()
  })
})

test('clicking a request navigates to /messages/:id', async () => {
  render(<Dashboard />, { wrapper: Wrapper })
  await waitFor(() => screen.getByText(/robinet cassé/i))
  fireEvent.click(screen.getByText(/robinet cassé/i))
  expect(mockNavigate).toHaveBeenCalledWith('/messages/conv-1')
})

test('shows profile views count', async () => {
  i18n.changeLanguage('fr')
  render(<Dashboard />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByText(/42/)).toBeInTheDocument()
  })
})

test('unread row shows the pill and emphasised text; read row does not', async () => {
  state.convs = [
    ...baseConvs(),
    { id: 'conv-2', client_id: 'c-2', created_at: '2026-06-25T09:00:00Z',
      messages: [{ id: 'm-2', content: 'Autre message lu', created_at: '2026-06-25T09:05:00Z', sender_id: 'c-2' }] },
  ]
  state.unread = { ...state.unread, byConversation: { 'conv-1': 3 } }
  render(<Dashboard />, { wrapper: Wrapper })
  const preview = await screen.findByText(/robinet cassé/i)
  expect(preview).toHaveClass('font-semibold', 'text-text')
  expect(screen.getByText('3')).toHaveAttribute('aria-hidden', 'true')
  expect(screen.getByText('Messages non lus : 3')).toHaveClass('sr-only')
  const other = screen.getByText(/Autre message lu/i)
  expect(other).toHaveClass('text-gray-500')
  expect(other).not.toHaveClass('font-semibold')
  expect(screen.getAllByText(/non lus/)).toHaveLength(1)
})

test('rows are ordered unread first', async () => {
  state.convs = [
    { id: 'conv-new', client_id: 'c-2', created_at: '2026-06-25T09:00:00Z',
      messages: [{ id: 'm-2', content: 'Recent lu', created_at: '2026-06-25T09:05:00Z', sender_id: 'c-2' }] },
    ...baseConvs(),
  ]
  state.unread = { ...state.unread, byConversation: { 'conv-1': 1 } }
  render(<Dashboard />, { wrapper: Wrapper })
  await screen.findByText(/robinet cassé/i)
  const items = screen.getAllByRole('listitem')
  expect(items[0]).toHaveTextContent(/robinet cassé/i)
  expect(items[1]).toHaveTextContent(/Recent lu/i)
})

test('a version change refetches and shows the new last message', async () => {
  const { rerender } = render(<Dashboard />, { wrapper: Wrapper })
  await screen.findByText(/robinet cassé/i)
  state.convs = [{
    ...baseConvs()[0],
    messages: [
      ...baseConvs()[0].messages,
      { id: 'm-9', content: 'Nouveau message live', created_at: '2026-06-24T10:00:00Z', sender_id: 'c-1' },
    ],
  }]
  state.unread = { ...state.unread, version: 1 }
  rerender(<Dashboard />)
  expect(await screen.findByText(/Nouveau message live/i)).toBeInTheDocument()
  expect(screen.queryByText(/chargement/i)).toBeNull()
})

test('does not open its own realtime channel', async () => {
  const { supabase } = await import('../supabaseClient')
  render(<Dashboard />, { wrapper: Wrapper })
  await screen.findByText(/robinet cassé/i)
  expect(supabase.channel).not.toHaveBeenCalled()
})
