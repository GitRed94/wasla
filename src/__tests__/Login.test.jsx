import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import Login from '../pages/Login'
import { supabase } from '../supabaseClient'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('../supabaseClient', () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn().mockResolvedValue({ error: null }),
      signInWithOtp: vi.fn().mockResolvedValue({ error: null }),
      verifyOtp: vi.fn().mockResolvedValue({ error: null }),
    },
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

test('renders email and phone tabs', () => {
  render(<Login />, { wrapper: Wrapper })
  expect(screen.getAllByText('Email')[0]).toBeInTheDocument()
  const phoneTab =
    screen.queryByText(/t.l.phone/i) ||
    screen.queryByText('Téléphone') ||
    screen.queryByText('Phone')
  expect(phoneTab).toBeTruthy()
})

test('shows email and password fields by default', () => {
  render(<Login />, { wrapper: Wrapper })
  expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
  expect(screen.getByLabelText(/mot de passe|password/i)).toBeInTheDocument()
})


function setup() {
  supabase.auth.signInWithPassword.mockClear()
  supabase.auth.signInWithOtp.mockClear()
  supabase.auth.verifyOtp.mockClear()
  render(<Login />, { wrapper: Wrapper })
}
const typeInto = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
const submit = () => fireEvent.click(document.querySelector('button[type="submit"]'))

test('empty email shows required error and does not call supabase', async () => {
  setup()
  typeInto(/mot de passe|password/i, 'secret123')
  submit()
  expect(await screen.findByText(i18n.t('errors.required'))).toBeInTheDocument()
  expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
})

test('email without @ shows invalid email error and does not call supabase', async () => {
  setup()
  typeInto(/email/i, 'nobody')
  typeInto(/mot de passe|password/i, 'secret123')
  submit()
  expect(await screen.findByText(i18n.t('errors.invalid_email'))).toBeInTheDocument()
  expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
})

test('email of only spaces shows required error', async () => {
  setup()
  typeInto(/email/i, '   ')
  typeInto(/mot de passe|password/i, 'secret123')
  submit()
  expect(await screen.findByText(i18n.t('errors.required'))).toBeInTheDocument()
  expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
})

test('empty password shows required error and does not call supabase', async () => {
  setup()
  typeInto(/email/i, 'a@b.co')
  submit()
  expect(await screen.findByText(i18n.t('errors.required'))).toBeInTheDocument()
  expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
})

test('server 500 shows server unavailable message', async () => {
  setup()
  supabase.auth.signInWithPassword.mockResolvedValueOnce({ error: { status: 500 } })
  typeInto(/email/i, 'a@b.co')
  typeInto(/mot de passe|password/i, 'secret123')
  submit()
  expect(await screen.findByText(i18n.t('errors.server_unavailable'))).toBeInTheDocument()
})

test('thrown network error shows server unavailable message', async () => {
  setup()
  supabase.auth.signInWithPassword.mockRejectedValueOnce(new Error('network'))
  typeInto(/email/i, 'a@b.co')
  typeInto(/mot de passe|password/i, 'secret123')
  submit()
  expect(await screen.findByText(i18n.t('errors.server_unavailable'))).toBeInTheDocument()
})

test('wrong credentials still shows auth_failed', async () => {
  setup()
  supabase.auth.signInWithPassword.mockResolvedValueOnce({ error: { status: 400 } })
  typeInto(/email/i, 'a@b.co')
  typeInto(/mot de passe|password/i, 'secret123')
  submit()
  expect(await screen.findByText(i18n.t('errors.auth_failed'))).toBeInTheDocument()
})

test('phone tab: empty phone shows required error', async () => {
  setup()
  fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.phone') }))
  submit()
  expect(await screen.findByText(i18n.t('errors.required'))).toBeInTheDocument()
  expect(supabase.auth.signInWithOtp).not.toHaveBeenCalled()
})

test('phone tab: empty otp shows required error', async () => {
  setup()
  fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.phone') }))
  typeInto(i18n.t('auth.phone'), '+213612345678')
  submit()
  await screen.findByLabelText(i18n.t('auth.enter_otp'))
  submit()
  expect(await screen.findByText(i18n.t('errors.required'))).toBeInTheDocument()
  expect(supabase.auth.verifyOtp).not.toHaveBeenCalled()
})

test('network failure returned as status 0 shows server unavailable message', async () => {
  setup()
  supabase.auth.signInWithPassword.mockResolvedValueOnce({ error: { status: 0 } })
  typeInto(/email/i, 'a@b.co')
  typeInto(/mot de passe|password/i, 'secret123')
  submit()
  expect(await screen.findByText(i18n.t('errors.server_unavailable'))).toBeInTheDocument()
  expect(screen.queryByText(i18n.t('errors.auth_failed'))).not.toBeInTheDocument()
})
