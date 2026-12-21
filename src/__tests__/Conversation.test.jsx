import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import Conversation from '../pages/Conversation'

const { mockNavigate, mockInsert, mockRpc, mockUpdate, mockEq, mockNeq, mockIs, mockRefresh, realtime } = vi.hoisted(() => {
  const mockIs = vi.fn().mockResolvedValue({ error: null })
  const mockNeq = vi.fn(() => ({ is: mockIs }))
  const mockEq = vi.fn(() => ({ neq: mockNeq }))
  return {
    mockNavigate: vi.fn(),
    mockRpc: vi.fn().mockResolvedValue({ data: null, error: { message: 'missing' } }),
    mockInsert: vi.fn().mockResolvedValue({ error: null }),
    mockUpdate: vi.fn(() => ({ eq: mockEq })),
    mockEq, mockNeq, mockIs,
    mockRefresh: vi.fn(),
    realtime: { handler: null },
  }
})

vi.mock('../supabaseClient', () => ({
  supabase: {
    from: vi.fn((table) => {
      if (table === 'conversations') {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: { id: 'conv-1', client_id: 'u-1', prestataire_id: 'p-1', prestataire_profiles: convState.profiles },
                error: null,
              }),
            }),
          }),
        }
      }
      if (table === 'messages') {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              order: vi.fn().mockResolvedValue({
                data: [
                  { id: 'm-1', content: 'Bonjour Karim', sender_id: 'u-1', created_at: '2026-06-24T10:00:00Z' },
                  { id: 'm-2', content: 'Bonjour, comment puis-je vous aider ?', sender_id: 'p-1', created_at: '2026-06-24T10:01:00Z' },
                ],
                error: null,
              }),
            }),
          }),
          insert: mockInsert,
          update: mockUpdate,
        }
      }
      return {}
    }),
    rpc: (...a) => mockRpc(...a),
    channel: vi.fn(() => {
      const ch = {
        on: vi.fn((_e, _f, cb) => { realtime.handler = cb; return ch }),
        subscribe: vi.fn(() => ch),
      }
      return ch
    }),
    removeChannel: vi.fn(),
  },
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: authState.id } }),
}))

vi.mock('../context/UnreadContext', () => ({
  useUnread: () => ({ count: 0, refresh: mockRefresh }),
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

const authState = { id: 'u-1' }
const convState = { profiles: { display_name: 'Karim Benali' } }

function Wrapper({ children }) {
  return (
    <MemoryRouter initialEntries={['/messages/conv-1']}>
      <I18nextProvider i18n={i18n}>
        <Routes>
          <Route path="/messages/:id" element={children} />
          <Route path="/login" element={<div>Login</div>} />
        </Routes>
      </I18nextProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  i18n.changeLanguage('fr')
  mockInsert.mockClear()
  mockUpdate.mockClear(); mockEq.mockClear(); mockNeq.mockClear(); mockIs.mockClear(); mockRefresh.mockClear()
  realtime.handler = null
  authState.id = 'u-1'
  convState.profiles = { display_name: 'Karim Benali' }
})

test('renders messages from both parties', async () => {
  render(<Conversation />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByText('Bonjour Karim')).toBeInTheDocument()
    expect(screen.getByText('Bonjour, comment puis-je vous aider ?')).toBeInTheDocument()
  })
})

test('send button and textarea are present', async () => {
  render(<Conversation />, { wrapper: Wrapper })
  await waitFor(() => screen.getByText('Bonjour Karim'))
  expect(screen.getByPlaceholderText(/Écrire un message/i)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Envoyer/i })).toBeInTheDocument()
})

test('sending a message calls supabase insert', async () => {
  render(<Conversation />, { wrapper: Wrapper })
  await waitFor(() => screen.getByText('Bonjour Karim'))
  fireEvent.change(screen.getByPlaceholderText(/Écrire un message/i), {
    target: { value: 'Je reviens demain.' },
  })
  fireEvent.click(screen.getByRole('button', { name: /Envoyer/i }))
  await waitFor(() => {
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({ content: 'Je reviens demain.', sender_id: 'u-1', conversation_id: 'conv-1' })
    )
  })
})

test('conversation container uses dynamic viewport height', async () => {
  render(<Conversation />, { wrapper: Wrapper })
  await waitFor(() => expect(screen.getByRole('main')).toBeInTheDocument())
  const cls = screen.getByRole('main').className
  expect(cls).toContain('100dvh')
  expect(cls).not.toContain('100vh')
})

test('marks incoming messages as read after loading, then refreshes the unread count', async () => {
  render(<Conversation />, { wrapper: Wrapper })
  await waitFor(() => expect(mockIs).toHaveBeenCalledWith('read_at', null))
  expect(mockUpdate).toHaveBeenCalledWith({ read_at: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/) })
  expect(mockEq).toHaveBeenCalledWith('conversation_id', 'conv-1')
  expect(mockNeq).toHaveBeenCalledWith('sender_id', 'u-1')
  await waitFor(() => expect(mockRefresh).toHaveBeenCalled())
})

test('realtime INSERT from the other party marks read again', async () => {
  render(<Conversation />, { wrapper: Wrapper })
  await waitFor(() => screen.getByText('Bonjour Karim'))
  await waitFor(() => expect(realtime.handler).toBeTruthy())
  await waitFor(() => expect(mockRefresh).toHaveBeenCalled())
  await new Promise(r => setTimeout(r, 20))
  mockUpdate.mockClear(); mockRefresh.mockClear()
  realtime.handler({ new: { id: 'm-3', content: 'Salut', sender_id: 'p-1', created_at: '2026-06-24T10:02:00Z' } })
  await waitFor(() => expect(mockUpdate).toHaveBeenCalledTimes(1))
  await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1))
})

test('realtime INSERT from me does not mark read', async () => {
  render(<Conversation />, { wrapper: Wrapper })
  await waitFor(() => screen.getByText('Bonjour Karim'))
  await waitFor(() => expect(realtime.handler).toBeTruthy())
  await waitFor(() => expect(mockRefresh).toHaveBeenCalled())
  await new Promise(r => setTimeout(r, 20))
  mockUpdate.mockClear(); mockRefresh.mockClear()
  realtime.handler({ new: { id: 'm-4', content: 'Moi', sender_id: 'u-1', created_at: '2026-06-24T10:03:00Z' } })
  await new Promise(r => setTimeout(r, 20))
  expect(mockUpdate).not.toHaveBeenCalled()
  expect(mockRefresh).not.toHaveBeenCalled()
})

test('client viewpoint: header links to the prestataire profile', async () => {
  render(<Conversation />, { wrapper: Wrapper })
  const link = await screen.findByRole('link', { name: /Karim Benali/ })
  expect(link).toHaveAttribute('href', '/prestataire/p-1')
})

test('prestataire viewpoint: generic label, no name, no link', async () => {
  authState.id = 'p-1'
  render(<Conversation />, { wrapper: Wrapper })
  await screen.findByText('Bonjour Karim')
  expect(screen.getAllByText('Client').length).toBeGreaterThan(0)
  expect(screen.queryByRole('link', { name: /Karim/ })).toBeNull()
  expect(screen.queryByText('undefined')).toBeNull()
})

test('send button has an accessible name and is disabled when blank', async () => {
  render(<Conversation />, { wrapper: Wrapper })
  await screen.findByText('Bonjour Karim')
  const btn = screen.getByRole('button', { name: 'Envoyer' })
  expect(btn).toBeDisabled()
  fireEvent.change(screen.getByPlaceholderText(/Écrire un message/i), { target: { value: 'x' } })
  expect(btn).not.toBeDisabled()
})

test('shows a time under each message and no emoji avatar', async () => {
  render(<Conversation />, { wrapper: Wrapper })
  await screen.findByText('Bonjour Karim')
  expect(screen.getAllByTestId('day-separator').length).toBeGreaterThan(0)
  expect(document.body.textContent).not.toContain('👤')
})

test('realtime INSERT appends the message', async () => {
  render(<Conversation />, { wrapper: Wrapper })
  await screen.findByText('Bonjour Karim')
  await waitFor(() => expect(realtime.handler).toBeTruthy())
  realtime.handler({ new: { id: 'm-9', content: 'Nouveau', sender_id: 'p-1', created_at: '2026-06-24T10:05:00Z' } })
  expect(await screen.findByText('Nouveau')).toBeInTheDocument()
})

test('a client sees the generic provider label and its initial when the provider name is missing', async () => {
  convState.profiles = null
  render(<Conversation />, { wrapper: Wrapper })
  await waitFor(() => screen.getByText('Bonjour Karim'))
  expect(screen.getByText('Prestataire')).toBeInTheDocument()
  expect(screen.queryByText('—')).toBeNull()
  expect(screen.getByText('P')).toBeInTheDocument()
})
