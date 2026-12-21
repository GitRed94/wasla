import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import PrestaDashboardTab from '../components/profile/PrestaDashboardTab'

const state = vi.hoisted(() => ({
  profile: { views: 42, bio: 'Hello', categories: ['plomberie'], wilaya: 'Alger', avatar_url: null },
  photoCount: 0,
  photoError: null,
  rows: [],
  maybeSingle: null,
  unread: { count: 7 },
}))

vi.mock('../context/UnreadContext', () => ({ useUnread: () => state.unread }))
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: { id: 'p-1' } }) }))
vi.mock('../hooks/useConversations', () => ({
  useConversations: () => ({ rows: state.rows, loading: false, error: false }),
}))
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('../supabaseClient', () => ({
  supabase: {
    from: vi.fn((table) => {
      if (table === 'prestataire_profiles') {
        return { select: () => ({ eq: () => ({ maybeSingle: state.maybeSingle }) }) }
      }
      return { select: () => ({ eq: () => Promise.resolve({ count: state.photoError ? null : state.photoCount, error: state.photoError }) }) }
    }),
  },
}))

function setup(props = {}) {
  return render(
    <MemoryRouter>
      <I18nextProvider i18n={i18n}>
        <PrestaDashboardTab onGoToProfile={vi.fn()} {...props} />
      </I18nextProvider>
    </MemoryRouter>
  )
}

const row = (i) => ({
  id: `c-${i}`, otherName: `Client ${i}`, categoryKey: null, avatarUrl: null,
  preview: `Message ${i}`, lastAt: '2026-12-20T10:00:00Z', unread: 0, role: 'prestataire',
})

beforeEach(() => {
  i18n.changeLanguage('fr')
  mockNavigate.mockClear()
  state.rows = []
  state.photoCount = 0
  state.photoError = null
  state.unread = { count: 7 }
  state.maybeSingle = vi.fn().mockImplementation(() => Promise.resolve({ data: state.profile, error: null }))
})

test('shows views, unread total and completeness 60 percent with a progressbar', async () => {
  setup()
  expect(await screen.findByText('42')).toBeInTheDocument()
  expect(screen.getByText('7')).toBeInTheDocument()
  const bar = screen.getByRole('progressbar')
  expect(bar).toHaveAttribute('aria-valuenow', '60')
  expect(screen.getByText('60 %')).toBeInTheDocument()
})

test('lists missing items in order and the action calls onGoToProfile', async () => {
  const onGoToProfile = vi.fn()
  setup({ onGoToProfile })
  await screen.findByText('42')
  const items = screen.getAllByRole('listitem').map(li => li.textContent)
  expect(items).toEqual(['Ajouter une photo de profil', 'Ajouter des photos de réalisations'])
  fireEvent.click(screen.getByRole('button', { name: /Compléter mon profil/i }))
  expect(onGoToProfile).toHaveBeenCalled()
})

test('shows only 3 latest rows with a Voir tout link to /messages', async () => {
  state.rows = [row(1), row(2), row(3), row(4)]
  setup()
  await screen.findByText('Message 1')
  expect(screen.getByText('Message 3')).toBeInTheDocument()
  expect(screen.queryByText('Message 4')).toBeNull()
  expect(screen.getByRole('link', { name: /Voir tout/i })).toHaveAttribute('href', '/messages')
})

test('opening a row navigates to the conversation', async () => {
  state.rows = [row(1)]
  setup()
  fireEvent.click(await screen.findByText('Message 1'))
  expect(mockNavigate).toHaveBeenCalledWith('/messages/c-1')
})

test('empty state without conversations', async () => {
  setup()
  expect(await screen.findByText(/Aucune demande/i)).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /Voir tout/i })).toBeNull()
})

test('uses maybeSingle and a null row gives 0 views without throwing', async () => {
  state.maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null })
  setup()
  await waitFor(() => expect(state.maybeSingle).toHaveBeenCalled())
  expect(await screen.findByText('0 %')).toBeInTheDocument()
  expect(screen.getByText('0')).toBeInTheDocument()
})

test('a failing photo-count query shows the profile without crashing', async () => {
  state.photoError = { message: 'boom' }
  setup()
  expect(await screen.findByText('42')).toBeInTheDocument()
  expect(screen.getByText('Ajouter des photos de réalisations')).toBeInTheDocument()
})
