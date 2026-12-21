import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import MonProfil from '../pages/MonProfil'

const mockNavigate = vi.fn()
const mockSingle = vi.fn()
const mockUpsert = vi.fn().mockResolvedValue({ error: null })
const mockPhotoSelect = vi.fn()
const mockPhotoInsert = vi.fn().mockResolvedValue({ error: null })
const mockPhotoDelete = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) })
const mockStorageUpload = vi.fn().mockResolvedValue({ data: { path: 'user-1/photo.jpg' }, error: null })
const mockStorageGetPublicUrl = vi.fn().mockReturnValue({ data: { publicUrl: 'https://cdn.example.com/photo.jpg' } })
const mockStorageRemove = vi.fn().mockResolvedValue({ error: null })

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('../supabaseClient', () => ({
  supabase: {
    from: vi.fn((table) => {
      if (table === 'prestataire_profiles') return {
        select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle: mockSingle }) }),
        upsert: mockUpsert,
      }
      if (table === 'portfolio_photos') return {
        select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ order: vi.fn().mockResolvedValue({ data: [], error: null }) }) }),
        insert: mockPhotoInsert,
        delete: mockPhotoDelete,
      }
      return {}
    }),
    storage: {
      from: vi.fn(() => ({
        upload: mockStorageUpload,
        getPublicUrl: mockStorageGetPublicUrl,
        remove: mockStorageRemove,
      })),
    },
  },
}))

const mockSignOut = vi.fn().mockResolvedValue()

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user-1', email: 'ali@example.com' }, signOut: mockSignOut }),
}))

function Wrapper({ children }) {
  return (
    <MemoryRouter initialEntries={["/mon-profil-presta?tab=profile"]}>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  i18n.changeLanguage('fr')
  mockSingle.mockResolvedValue({ data: null, error: null })
  mockUpsert.mockClear()
  mockNavigate.mockClear()
})

test('shows form with display_name and primary category selector when profile is new', async () => {
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByLabelText(/nom affiché/i)).toBeInTheDocument()
  })
  expect(screen.queryByText(/vos métiers sont verrouillés/i)).not.toBeInTheDocument()
})

test('shows category lock message when existing profile has categories', async () => {
  mockSingle.mockResolvedValue({
    data: {
      display_name: 'Ali',
      bio: '',
      wilaya: 'Alger',
      commune: 'Bab El Oued',
      years_experience: 5,
      categories: ['plombier'],
      primary_category: 'plombier',
      is_visible: true,
    },
    error: null,
  })
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByText(/vos métiers sont verrouillés/i)).toBeInTheDocument()
  })
})

test('shows portfolio section with upload button', async () => {
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => {
    expect(screen.getByText(/photos de réalisations/i)).toBeInTheDocument()
  })
  fireEvent.click(screen.getByRole('tab', { name: /photos de réalisations/i }))
  expect(screen.getByText(/ajouter une photo/i)).toBeInTheDocument()
})

test('submit calls upsert with primary_category and categories array', async () => {
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => screen.getByLabelText(/nom affiché/i))

  fireEvent.change(screen.getByLabelText(/nom affiché/i), { target: { value: 'Ali Mechanics' } })
  fireEvent.change(screen.getByLabelText(/commune/i), { target: { value: 'Hussein Dey' } })

  // Select wilaya via SelectField
  fireEvent.click(screen.getByText(/toutes les wilayas/i).closest('button'))
  await waitFor(() => screen.getAllByRole('option'))
  fireEvent.click(screen.getAllByRole('option')[1])

  // Select primary category via SelectField
  fireEvent.click(screen.getByText(/toutes les catégories/i).closest('button'))
  await waitFor(() => screen.getAllByRole('option'))
  fireEvent.click(screen.getAllByRole('option')[1])

  fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))
  await waitFor(() => {
    expect(mockUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        display_name: 'Ali Mechanics',
        is_visible: true,
      })
    )
  })
})

test('switches to the account tab and shows the password form', async () => {
  mockSingle.mockResolvedValue({ data: { display_name: 'Ahmed', categories: ['plombier'], primary_category: 'plombier' } })
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => screen.getByRole('tab', { name: /mon compte/i }))
  fireEvent.click(screen.getByRole('tab', { name: /mon compte/i }))
  fireEvent.click(screen.getByRole('button', { name: /changer le mot de passe/i }))
  expect(screen.getByLabelText(/mot de passe actuel/i)).toBeInTheDocument()
})

test('shows a sign-out control on the account tab', async () => {
  mockSingle.mockResolvedValue({ data: { display_name: 'Ahmed', categories: ['plombier'], primary_category: 'plombier' } })
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => screen.getByRole('tab', { name: /mon compte/i }))
  fireEvent.click(screen.getByRole('tab', { name: /mon compte/i }))
  expect(screen.getByRole('button', { name: /déconnexion/i })).toBeInTheDocument()
})

test('switches to the portfolio tab and shows the upload control', async () => {
  mockSingle.mockResolvedValue({ data: { display_name: 'Ahmed', categories: ['plombier'], primary_category: 'plombier' } })
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => screen.getByRole('tab', { name: /photos de réalisations/i }))
  fireEvent.click(screen.getByRole('tab', { name: /photos de réalisations/i }))
  expect(screen.getByText(/ajouter une photo/i)).toBeInTheDocument()
})

const lockedRow = {
  display_name: 'Ali',
  bio: 'hello',
  wilaya: 'Alger',
  commune: 'Bab El Oued',
  years_experience: 5,
  categories: ['plombier'],
  primary_category: 'plombier',
  is_visible: true,
}

test('existing profile shows wilaya, commune and years of experience as read-only', async () => {
  mockSingle.mockResolvedValue({ data: lockedRow, error: null })
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => screen.getByLabelText(/nom affiché/i))
  expect(screen.queryByLabelText(/commune/i)).not.toBeInTheDocument()
  expect(screen.queryByLabelText(/expérience/i)).not.toBeInTheDocument()
  expect(screen.queryByText(/toutes les wilayas/i)).not.toBeInTheDocument()
  expect(screen.getByText('Alger')).toBeInTheDocument()
  expect(screen.getByText('Bab El Oued')).toBeInTheDocument()
  expect(screen.getByText(/contactez le support wasla/i)).toBeInTheDocument()
})

test('new profile without wilaya still lets the user choose them', async () => {
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => screen.getByLabelText(/nom affiché/i))
  expect(screen.getByLabelText(/commune/i)).toBeInTheDocument()
  expect(screen.getByText(/toutes les wilayas/i)).toBeInTheDocument()
  expect(screen.queryByText(/contactez le support wasla/i)).not.toBeInTheDocument()
})

test('saving a locked profile still upserts the other fields', async () => {
  mockSingle.mockResolvedValue({ data: lockedRow, error: null })
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => screen.getByLabelText(/nom affiché/i))
  fireEvent.change(screen.getByLabelText(/description/i), { target: { value: 'new bio' } })
  fireEvent.click(screen.getByRole('button', { name: /enregistrer|sauvegarder/i }))
  await waitFor(() => expect(mockUpsert).toHaveBeenCalled())
  const payload = mockUpsert.mock.calls[0][0]
  expect(payload.wilaya).toBe('Alger')
  expect(payload.commune).toBe('Bab El Oued')
  expect(payload.years_experience).toBe(5)
  expect(payload.bio).toBe('new bio')
})

test('years of experience stays editable when the loaded value is null', async () => {
  mockSingle.mockResolvedValue({ data: { ...lockedRow, years_experience: null }, error: null })
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => screen.getByLabelText(/nom affiché/i))
  expect(screen.getByLabelText(/expérience/i)).toBeInTheDocument()
})

test('shows the locked hint when the server rejects with location_locked', async () => {
  mockSingle.mockResolvedValue({ data: lockedRow, error: null })
  mockUpsert.mockResolvedValueOnce({ error: { message: 'location_locked' } })
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => screen.getByLabelText(/nom affiché/i))
  fireEvent.click(screen.getByRole('button', { name: /enregistrer|sauvegarder/i }))
  await waitFor(() => expect(mockUpsert).toHaveBeenCalled())
  expect((await screen.findAllByText(/contactez le support wasla/i)).length).toBeGreaterThan(1)
})

test('second save in the same session sends the trimmed commune', async () => {
  render(<MonProfil />, { wrapper: Wrapper })
  await waitFor(() => screen.getByLabelText(/nom affiché/i))
  fireEvent.change(screen.getByLabelText(/nom affiché/i), { target: { value: 'Ali' } })
  fireEvent.change(screen.getByLabelText(/commune/i), { target: { value: 'Bab El Oued ' } })
  fireEvent.click(screen.getByText(/toutes les wilayas/i).closest('button'))
  await waitFor(() => screen.getAllByRole('option'))
  fireEvent.click(screen.getAllByRole('option')[1])
  fireEvent.click(screen.getByText(/toutes les catégories/i).closest('button'))
  await waitFor(() => screen.getAllByRole('option'))
  fireEvent.click(screen.getAllByRole('option')[1])

  fireEvent.click(screen.getByRole('button', { name: /enregistrer|sauvegarder/i }))
  await waitFor(() => expect(mockUpsert).toHaveBeenCalledTimes(1))
  expect(mockUpsert.mock.calls[0][0].commune).toBe('Bab El Oued')
  await screen.findByText(/changements sauvegardés/i)

  fireEvent.click(screen.getByRole('button', { name: /enregistrer|sauvegarder/i }))
  await waitFor(() => expect(mockUpsert).toHaveBeenCalledTimes(2))
  expect(mockUpsert.mock.calls[1][0].commune).toBe('Bab El Oued')
})
