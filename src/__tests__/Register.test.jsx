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
  const msg = 'Le mot de passe ne respecte pas toutes les règles.'
  expect(i18n.t('errors.password_rules_unmet')).toBe(msg)
  expect(await screen.findByText(msg)).toBeInTheDocument()
  expect(document.getElementById('reg-password-error')).toHaveTextContent(msg)
  expect(screen.getAllByRole('alert')).toHaveLength(1)
  expect(supabase.auth.signUp).not.toHaveBeenCalled()
})

test('email register: signUp receives the trimmed email', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.auth.signUp.mockClear()
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: ' user@example.com ' } })
  fireEvent.change(screen.getByLabelText(/mot de passe/i), { target: { value: 'Abcdef12!x' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  await waitFor(() => expect(supabase.auth.signUp).toHaveBeenCalled())
  expect(supabase.auth.signUp.mock.calls[0][0].email).toBe('user@example.com')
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

test.each(['00213612345678', '0612345678', '612345678'])(
  'phone register: %s is accepted and sent as +213612345678',
  async typed => {
    const { supabase } = await import('../supabaseClient')
    supabase.auth.signInWithOtp.mockClear()
    render(<Register />, { wrapper: Wrapper })
    await pickRole()
    fireEvent.click(screen.getByRole('button', { name: 'Téléphone' }))
    fireEvent.change(screen.getByLabelText('Téléphone'), { target: { value: typed } })
    fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
    await screen.findByLabelText(/code/i)
    expect(supabase.auth.signInWithOtp).toHaveBeenCalledWith(
      expect.objectContaining({ phone: '+213612345678' })
    )
  }
)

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

async function goToStep2(roleRegex) {
  fireEvent.click(screen.getByText(roleRegex).closest('label'))
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@test.com' } })
  fireEvent.change(screen.getByLabelText(/mot de passe/i), { target: { value: 'Test1234!' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  await screen.findByText(/terminer plus tard/i)
}

test('prestataire step 2 empty submit flags all four required fields', async () => {
  render(<Register />, { wrapper: Wrapper })
  await goToStep2(/prestataire — je propose/i)
  fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))
  const alerts = await screen.findAllByRole('alert')
  expect(alerts).toHaveLength(4)
  for (const id of ['s2-display-name', 's2-wilaya', 's2-commune', 's2-primary-category']) {
    expect(document.getElementById(id + '-error')).toHaveTextContent('Ce champ est requis')
    expect(document.getElementById(id)).toHaveAttribute('aria-invalid', 'true')
    expect(document.getElementById(id)).toHaveAttribute('aria-describedby', id + '-error')
  }
  expect(mockUpsert).not.toHaveBeenCalled()
})

test('prestataire step 2: whitespace-only name is empty; typing clears that error only', async () => {
  render(<Register />, { wrapper: Wrapper })
  await goToStep2(/prestataire — je propose/i)
  fireEvent.change(document.getElementById('s2-display-name'), { target: { value: '   ' } })
  fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))
  await screen.findAllByRole('alert')
  expect(document.getElementById('s2-display-name-error')).toBeInTheDocument()
  fireEvent.change(document.getElementById('s2-display-name'), { target: { value: 'Ali' } })
  expect(document.getElementById('s2-display-name-error')).toBeNull()
  expect(document.getElementById('s2-commune-error')).toBeInTheDocument()
})

test('prestataire step 2: selecting a wilaya clears its error', async () => {
  render(<Register />, { wrapper: Wrapper })
  await goToStep2(/prestataire — je propose/i)
  fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))
  await screen.findAllByRole('alert')
  expect(document.getElementById('s2-wilaya-error')).toBeInTheDocument()
  fireEvent.click(document.getElementById('s2-wilaya'))
  fireEvent.click(screen.getAllByRole('option')[1])
  expect(document.getElementById('s2-wilaya-error')).toBeNull()
  expect(document.getElementById('s2-primary-category-error')).toBeInTheDocument()
})

test('prestataire step 2: selecting a category clears its error', async () => {
  render(<Register />, { wrapper: Wrapper })
  await goToStep2(/prestataire — je propose/i)
  fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))
  await screen.findAllByRole('alert')
  fireEvent.click(document.getElementById('s2-primary-category'))
  fireEvent.click(screen.getAllByRole('option')[1])
  expect(document.getElementById('s2-primary-category-error')).toBeNull()
})

test('prestataire step 2: upsert failure shows generic error in banner only', async () => {
  mockUpsert.mockResolvedValueOnce({ error: { message: 'boom' } })
  render(<Register />, { wrapper: Wrapper })
  await goToStep2(/prestataire — je propose/i)
  fireEvent.change(document.getElementById('s2-display-name'), { target: { value: 'Ali' } })
  fireEvent.change(document.getElementById('s2-commune'), { target: { value: 'Bab Ezzouar' } })
  fireEvent.click(document.getElementById('s2-wilaya'))
  fireEvent.click(screen.getAllByRole('option')[1])
  fireEvent.click(document.getElementById('s2-primary-category'))
  fireEvent.click(screen.getAllByRole('option')[1])
  fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))
  expect(await screen.findByText(i18n.t('errors.generic'))).toBeInTheDocument()
  expect(screen.queryAllByRole('alert')).toHaveLength(0)
})

test('client step 2 empty submit flags first name, last name and wilaya; empty phone allowed', async () => {
  render(<Register />, { wrapper: Wrapper })
  await goToStep2(/client — je cherche/i)
  fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))
  const alerts = await screen.findAllByRole('alert')
  expect(alerts).toHaveLength(3)
  for (const id of ['s2-first-name', 's2-last-name', 's2-client-wilaya']) {
    expect(document.getElementById(id + '-error')).toHaveTextContent('Ce champ est requis')
    expect(document.getElementById(id)).toHaveAttribute('aria-invalid', 'true')
  }
  expect(document.getElementById('s2-client-phone-error')).toBeNull()
})

test('client step 2: invalid phone shows invalid_phone under the phone input; selecting wilaya clears error', async () => {
  render(<Register />, { wrapper: Wrapper })
  await goToStep2(/client — je cherche/i)
  fireEvent.change(document.getElementById('s2-client-phone'), { target: { value: '123' } })
  fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))
  await screen.findAllByRole('alert')
  expect(document.getElementById('s2-client-phone-error')).toHaveTextContent(i18n.t('errors.invalid_phone'))
  expect(document.getElementById('s2-client-phone')).toHaveAttribute('aria-invalid', 'true')
  fireEvent.click(document.getElementById('s2-client-wilaya'))
  fireEvent.click(screen.getAllByRole('option')[1])
  expect(document.getElementById('s2-client-wilaya-error')).toBeNull()
  fireEvent.change(document.getElementById('s2-client-phone'), { target: { value: '+2136' } })
  expect(document.getElementById('s2-client-phone-error')).toBeNull()
})

test('client step 2: update failure shows generic error in banner only', async () => {
  mockUpdate.mockReturnValueOnce({ eq: vi.fn().mockResolvedValue({ error: { message: 'boom' } }) })
  render(<Register />, { wrapper: Wrapper })
  await goToStep2(/client — je cherche/i)
  fireEvent.change(document.getElementById('s2-first-name'), { target: { value: 'A' } })
  fireEvent.change(document.getElementById('s2-last-name'), { target: { value: 'B' } })
  fireEvent.click(document.getElementById('s2-client-wilaya'))
  fireEvent.click(screen.getAllByRole('option')[1])
  fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))
  expect(await screen.findByText(i18n.t('errors.generic'))).toBeInTheDocument()
  expect(screen.queryAllByRole('alert')).toHaveLength(0)
})

test('register: switching email to phone tab clears the server banner', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.auth.signUp.mockResolvedValueOnce({ data: null, error: { status: 500 } })
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@test.com' } })
  fireEvent.change(screen.getByLabelText(/mot de passe/i), { target: { value: 'Test1234!' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  expect(await screen.findByText(i18n.t('errors.server_unavailable'))).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Téléphone' }))
  expect(screen.queryByText(i18n.t('errors.server_unavailable'))).not.toBeInTheDocument()
})

test('register: switching phone to email tab clears the server banner', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.auth.signInWithOtp.mockResolvedValueOnce({ error: { status: 500 } })
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  fireEvent.click(screen.getByRole('button', { name: 'Téléphone' }))
  fireEvent.change(screen.getByLabelText('Téléphone'), { target: { value: '0612345678' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
  expect(await screen.findByText(i18n.t('errors.server_unavailable'))).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Email' }))
  expect(screen.queryByText(i18n.t('errors.server_unavailable'))).not.toBeInTheDocument()
})

async function fillAndSignUp() {
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@test.com' } })
  fireEvent.change(screen.getByLabelText(/mot de passe/i), { target: { value: 'Test1234!' } })
  fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }))
}

test('register: switching tabs clears the success message', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.auth.signUp.mockResolvedValueOnce({ data: { user: { id: 'u' }, session: null }, error: null })
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  await fillAndSignUp()
  expect(await screen.findByText(/Inscription réussie/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Téléphone' }))
  expect(screen.queryByText(/Inscription réussie/)).not.toBeInTheDocument()
})

test('register: changing role clears the banner', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.auth.signUp.mockResolvedValueOnce({ data: null, error: { status: 500 } })
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  await fillAndSignUp()
  expect(await screen.findByText(i18n.t('errors.server_unavailable'))).toBeInTheDocument()
  fireEvent.click(screen.getByText(/prestataire — je propose/i).closest('label'))
  expect(screen.queryByText(i18n.t('errors.server_unavailable'))).not.toBeInTheDocument()
})

test('register: changing role clears the success message', async () => {
  const { supabase } = await import('../supabaseClient')
  supabase.auth.signUp.mockResolvedValueOnce({ data: { user: { id: 'u' }, session: null }, error: null })
  render(<Register />, { wrapper: Wrapper })
  await pickRole()
  await fillAndSignUp()
  expect(await screen.findByText(/Inscription réussie/)).toBeInTheDocument()
  fireEvent.click(screen.getByText(/prestataire — je propose/i).closest('label'))
  expect(screen.queryByText(/Inscription réussie/)).not.toBeInTheDocument()
})
