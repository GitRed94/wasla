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

const pwdLabel = /mot de passe|password/i
const req = () => i18n.t('errors.required')

test('empty submit flags both email and password with their own errors', async () => {
  setup()
  submit()
  const alerts = await screen.findAllByRole('alert')
  expect(alerts).toHaveLength(2)
  alerts.forEach(a => expect(a).toHaveTextContent(req()))
  const email = screen.getByLabelText(/email/i)
  const password = screen.getByLabelText(pwdLabel)
  expect(email).toHaveAttribute('aria-invalid', 'true')
  expect(password).toHaveAttribute('aria-invalid', 'true')
  expect(email).toHaveAttribute('aria-describedby', 'email-error')
  expect(password).toHaveAttribute('aria-describedby', 'password-error')
  expect(document.getElementById('email-error')).toHaveTextContent(req())
  expect(document.getElementById('password-error')).toHaveTextContent(req())
  expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
})

test('email without @ shows invalid email under email only', async () => {
  setup()
  typeInto(/email/i, 'abc')
  typeInto(pwdLabel, 'secret123')
  submit()
  expect(await screen.findByText(i18n.t('errors.invalid_email'))).toBeInTheDocument()
  expect(screen.getAllByRole('alert')).toHaveLength(1)
  expect(document.getElementById('email-error')).toHaveTextContent(i18n.t('errors.invalid_email'))
  expect(screen.getByLabelText(pwdLabel)).not.toHaveAttribute('aria-invalid', 'true')
  expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
})

test('email of only spaces counts as empty', async () => {
  setup()
  typeInto(/email/i, '   ')
  typeInto(pwdLabel, 'secret123')
  submit()
  await screen.findByRole('alert')
  expect(document.getElementById('email-error')).toHaveTextContent(req())
  expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
})

test('empty password shows required under password only', async () => {
  setup()
  typeInto(/email/i, 'a@b.co')
  submit()
  await screen.findByRole('alert')
  expect(screen.getAllByRole('alert')).toHaveLength(1)
  expect(document.getElementById('password-error')).toHaveTextContent(req())
  expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
})

test('typing in email clears its error but keeps the password error', async () => {
  setup()
  submit()
  await screen.findAllByRole('alert')
  typeInto(/email/i, 'a')
  expect(document.getElementById('email-error')).toBeNull()
  expect(screen.getByLabelText(/email/i)).not.toHaveAttribute('aria-invalid', 'true')
  expect(document.getElementById('password-error')).toBeInTheDocument()
  expect(screen.getByLabelText(pwdLabel)).toHaveAttribute('aria-invalid', 'true')
})

test('server 500 shows server unavailable message', async () => {
  setup()
  supabase.auth.signInWithPassword.mockResolvedValueOnce({ error: { status: 500 } })
  typeInto(/email/i, 'a@b.co')
  typeInto(/mot de passe|password/i, 'secret123')
  submit()
  expect(await screen.findByText(i18n.t('errors.server_unavailable'))).toBeInTheDocument()
  expect(screen.queryByRole('alert')).toBeNull()
  expect(document.querySelector('[aria-invalid="true"]')).toBeNull()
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

test('phone tab: empty phone shows required under phone', async () => {
  setup()
  fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.phone') }))
  submit()
  await screen.findByRole('alert')
  expect(document.getElementById('phone-error')).toHaveTextContent(req())
  expect(screen.getByLabelText(i18n.t('auth.phone'))).toHaveAttribute('aria-invalid', 'true')
  expect(supabase.auth.signInWithOtp).not.toHaveBeenCalled()
})

test('phone tab: bad format shows invalid_phone under phone', async () => {
  setup()
  fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.phone') }))
  typeInto(i18n.t('auth.phone'), '12ab')
  submit()
  await screen.findByRole('alert')
  expect(document.getElementById('phone-error')).toHaveTextContent(i18n.t('errors.invalid_phone'))
  expect(supabase.auth.signInWithOtp).not.toHaveBeenCalled()
})

test.each(['+212612345678', '0212345678', '0412345678'])(
  'phone tab: %s is refused (Algerian mobiles only)',
  async typed => {
    setup()
    fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.phone') }))
    typeInto(i18n.t('auth.phone'), typed)
    submit()
    await screen.findByRole('alert')
    expect(document.getElementById('phone-error')).toHaveTextContent(i18n.t('errors.invalid_phone'))
    expect(supabase.auth.signInWithOtp).not.toHaveBeenCalled()
  }
)

test.each(['00213612345678', '0612345678', '612345678', '+213 612 34 56 78'])(
  'phone tab: %s is accepted and sent as +213612345678',
  async typed => {
    setup()
    fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.phone') }))
    typeInto(i18n.t('auth.phone'), typed)
    submit()
    await screen.findByLabelText(i18n.t('auth.enter_otp'))
    expect(supabase.auth.signInWithOtp).toHaveBeenCalledWith({ phone: '+213612345678' })
  }
)

test('phone tab: empty otp shows required under otp', async () => {
  setup()
  fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.phone') }))
  typeInto(i18n.t('auth.phone'), '+213612345678')
  submit()
  await screen.findByLabelText(i18n.t('auth.enter_otp'))
  submit()
  await screen.findByRole('alert')
  expect(document.getElementById('otp-error')).toHaveTextContent(req())
  expect(screen.getByLabelText(i18n.t('auth.enter_otp'))).toHaveAttribute('aria-invalid', 'true')
  expect(supabase.auth.verifyOtp).not.toHaveBeenCalled()
})

test('switching tabs resets field errors', async () => {
  setup()
  submit()
  await screen.findAllByRole('alert')
  fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.phone') }))
  fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.email') }))
  expect(screen.queryByRole('alert')).toBeNull()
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

test('switching from email to phone tab clears the auth_failed banner', async () => {
  setup()
  supabase.auth.signInWithPassword.mockResolvedValueOnce({ error: { status: 400 } })
  typeInto(/email/i, 'a@b.co')
  typeInto(pwdLabel, 'secret123')
  submit()
  expect(await screen.findByText(i18n.t('errors.auth_failed'))).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.phone') }))
  expect(screen.queryByText(i18n.t('errors.auth_failed'))).not.toBeInTheDocument()
})

test('switching from phone to email tab clears the server_unavailable banner', async () => {
  setup()
  supabase.auth.signInWithOtp.mockRejectedValueOnce({ status: 500 })
  fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.phone') }))
  typeInto(i18n.t('auth.phone'), '+213612345678')
  submit()
  expect(await screen.findByText(i18n.t('errors.server_unavailable'))).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: i18n.t('auth.email') }))
  expect(screen.queryByText(i18n.t('errors.server_unavailable'))).not.toBeInTheDocument()
})
