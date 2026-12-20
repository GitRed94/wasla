import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import Register from '../pages/Register'

const mockNavigate = vi.fn()
const mockUpsert = vi.fn().mockResolvedValue({ error: null })
const mockUpdate = vi.fn().mockReturnValue({
  eq: vi.fn().mockResolvedValue({ error: null }),
})

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('../supabaseClient', () => ({
  supabase: {
    auth: {
      signUp: vi.fn().mockResolvedValue({
        data: { user: { id: 'user-1' }, session: { access_token: 'tok' } },
        error: null,
      }),
      signInWithOtp: vi.fn().mockResolvedValue({ error: null }),
      verifyOtp: vi.fn().mockResolvedValue({
        data: { user: { id: 'user-1' }, session: { access_token: 'tok' } },
        error: null,
      }),
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: 'user-1' } },
      }),
    },
    from: vi.fn((table) => {
      if (table === 'prestataire_profiles') return { upsert: mockUpsert }
      if (table === 'profiles') return { update: mockUpdate }
      return {}
    }),
  },
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: null }),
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
  mockUpsert.mockClear()
  mockUpdate.mockClear()
})

test('renders role selection', () => {
  render(<Register />, { wrapper: Wrapper })
  expect(screen.getAllByText(/client/i)[0]).toBeInTheDocument()
  expect(screen.getAllByText(/prestataire/i)[0]).toBeInTheDocument()
})

test('shows email and phone tabs', () => {
  render(<Register />, { wrapper: Wrapper })
  expect(screen.getAllByText('Email')[0]).toBeInTheDocument()
  expect(screen.getByText('Téléphone')).toBeInTheDocument()
})

test('shows prestataire step 2 after successful email registration', async () => {
  render(<Register />, { wrapper: Wrapper })
  fireEvent.click(screen.getByText(/prestataire — je propose/i).closest('label'))
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@test.com' } })
  fireEvent.change(screen.getByLabelText(/mot de passe/i), { target: { value: 'Test1234!' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  await waitFor(() => {
    expect(screen.getByText(/complétez votre profil prestataire/i)).toBeInTheDocument()
  })
})

test('shows client step 2 after successful email registration', async () => {
  render(<Register />, { wrapper: Wrapper })
  fireEvent.click(screen.getByText(/client — je cherche/i).closest('label'))
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@test.com' } })
  fireEvent.change(screen.getByLabelText(/mot de passe/i), { target: { value: 'Test1234!' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  await waitFor(() => {
    expect(screen.getByText(/complétez votre profil/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/prénom/i)).toBeInTheDocument()
  })
})

test('skip button in step 2 navigates without saving', async () => {
  render(<Register />, { wrapper: Wrapper })
  fireEvent.click(screen.getByText(/client — je cherche/i).closest('label'))
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@test.com' } })
  fireEvent.change(screen.getByLabelText(/mot de passe/i), { target: { value: 'Test1234!' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  await waitFor(() => screen.getByText(/terminer plus tard/i))
  fireEvent.click(screen.getByText(/terminer plus tard/i))
  expect(mockNavigate).toHaveBeenCalledWith('/')
  expect(mockUpdate).not.toHaveBeenCalled()
})

async function pickRole() {
  fireEvent.click(screen.getByText(/client — je cherche/i).closest('label'))
}

test('email register: nothing typed flags email and password with an alert each', async () => {
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  const alerts = await screen.findAllByRole('alert')
  expect(alerts).toHaveLength(2)
  expect(document.getElementById('reg-email-error')).toHaveTextContent('Ce champ est requis')
  expect(document.getElementById('reg-password-error')).toHaveTextContent('Ce champ est requis')
  expect(document.getElementById('reg-email')).toHaveAttribute('aria-invalid', 'true')
  expect(document.getElementById('reg-password')).toHaveAttribute('aria-invalid', 'true')
  expect(document.getElementById('reg-email')).toHaveAttribute('aria-describedby', 'reg-email-error')
})

test('email register: weak password shows rules message under the password field, not in banner', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.auth.signUp.mockClear()
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'a@b.co' } })
  fireEvent.change(screen.getByLabelText(/mot de passe/i), { target: { value: 'abc' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  const msg = i18n.t('account.password_rules_not_met')
  expect(await screen.findByText(msg)).toBeInTheDocument()
  expect(document.getElementById('reg-password-error')).toHaveTextContent(msg)
  expect(screen.getAllByRole('alert')).toHaveLength(1)
  expect(supabase.auth.signUp).not.toHaveBeenCalled()
})

test('email register: editing a field clears its error', async () => {
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  await screen.findAllByRole('alert')
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'a' } })
  expect(document.getElementById('reg-email-error')).toBeNull()
  expect(document.getElementById('reg-email')).not.toHaveAttribute('aria-invalid', 'true')
  expect(document.getElementById('reg-password-error')).not.toBeNull()
})

test('email register: server error stays in banner only', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.auth.signUp.mockResolvedValueOnce({ data: null, error: { status: 429 } })
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@test.com' } })
  fireEvent.change(screen.getByLabelText(/mot de passe/i), { target: { value: 'Test1234!' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  expect(await screen.findByText(/trop de tentatives/i)).toBeInTheDocument()
  expect(document.getElementById('reg-email-error')).toBeNull()
  expect(document.getElementById('reg-password-error')).toBeNull()
})

test('phone register: empty and invalid phone show error under the phone input', async () => {
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.click(screen.getByRole('button', { name: 'Téléphone' }))
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  expect(await screen.findByText('Ce champ est requis')).toBeInTheDocument()
  expect(document.getElementById('reg-phone')).toHaveAttribute('aria-invalid', 'true')
  expect(document.getElementById('reg-phone-error')).toHaveTextContent('Ce champ est requis')
  fireEvent.change(screen.getByLabelText('Téléphone'), { target: { value: '123' } })
  expect(document.getElementById('reg-phone-error')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  expect(await screen.findByText(i18n.t('errors.invalid_phone'))).toBeInTheDocument()
  expect(document.getElementById('reg-phone-error')).toHaveTextContent(i18n.t('errors.invalid_phone'))
})

test('email register: email without @ shows invalid email error', async () => {
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'abc' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  expect(await screen.findByText('Email invalide')).toBeInTheDocument()
})

test('email register: empty password shows an error and does not call supabase', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.auth.signUp.mockClear()
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'a@b.co' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  expect(await screen.findByText('Ce champ est requis')).toBeInTheDocument()
  expect(supabase.auth.signUp).not.toHaveBeenCalled()
})

test('otp step: empty code shows required error', async () => {
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.click(screen.getByRole('button', { name: 'Téléphone' }))
  fireEvent.change(screen.getByLabelText('Téléphone'), { target: { value: '+213612345678' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  const otpInput = await screen.findByLabelText(/code/i)
  expect(otpInput).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /vérifier/i }))
  expect(await screen.findByText('Ce champ est requis')).toBeInTheDocument()
  expect(document.getElementById('reg-otp')).toHaveAttribute('aria-invalid', 'true')
  expect(document.getElementById('reg-otp-error')).toHaveTextContent('Ce champ est requis')
})

test('email register: server 500 shows server unavailable message', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.auth.signUp.mockResolvedValueOnce({ data: null, error: { status: 500 } })
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@test.com' } })
  fireEvent.change(screen.getByLabelText(/mot de passe/i), { target: { value: 'Test1234!' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  expect(await screen.findByText(i18n.t('errors.server_unavailable'))).toBeInTheDocument()
})
