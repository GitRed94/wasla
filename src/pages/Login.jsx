import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import { EMAIL_REGEX, ALGERIA_MOBILE_REGEX, normalizePhone } from '../data/validation'
import useFieldErrors from '../hooks/useFieldErrors'
import FieldError, { inputClass } from '../components/ui/FieldError'


function authErrorKey(error) {
  return !error.status || error.status >= 500
    ? 'errors.server_unavailable'
    : 'errors.auth_failed'
}

export default function Login() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect') || '/'
  const [tab, setTab] = useState('email')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [error, setError] = useState('')
  const { errors, validate, clearError, resetErrors } = useFieldErrors()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) navigate(redirect)
  }, [user, navigate, redirect])

  async function handleEmailLogin(e) {
    e.preventDefault()
    setError('')
    resetErrors()
    const cleanEmail = email.trim()
    const ok = validate([
      ['email', !cleanEmail ? t('errors.required') : !EMAIL_REGEX.test(cleanEmail) ? t('errors.invalid_email') : ''],
      ['password', !password ? t('errors.required') : ''],
    ])
    if (!ok) return
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password })
      if (error) setError(t(authErrorKey(error)))
      else navigate(redirect)
    } catch {
      setError(t('errors.server_unavailable'))
    } finally {
      setLoading(false)
    }
  }

  async function handleSendOtp(e) {
    e.preventDefault()
    setError('')
    resetErrors()
    const normalizedPhone = normalizePhone(phone)
    const ok = validate([
      ['phone', !phone.trim() ? t('errors.required') : !ALGERIA_MOBILE_REGEX.test(normalizedPhone) ? t('errors.invalid_phone') : ''],
    ])
    if (!ok) return
    setPhone(normalizedPhone)
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithOtp({ phone: normalizedPhone })
      if (error) setError(t(authErrorKey(error)))
      else setOtpSent(true)
    } catch {
      setError(t('errors.server_unavailable'))
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault()
    setError('')
    resetErrors()
    const ok = validate([['otp', !otp.trim() ? t('errors.required') : '']])
    if (!ok) return
    setLoading(true)
    try {
      const { error } = await supabase.auth.verifyOtp({ phone, token: otp, type: 'sms' })
      if (error) setError(t(authErrorKey(error)))
      else navigate(redirect)
    } catch {
      setError(t('errors.server_unavailable'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-surface-muted px-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-sm p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('auth.login_title')}</h1>

        <div className="flex rounded-lg overflow-hidden border border-gray-200 mb-6">
          <button
            onClick={() => { setTab('email'); setError(''); resetErrors() }}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${tab === 'email' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            {t('auth.email')}
          </button>
          <button
            onClick={() => { setTab('phone'); setError(''); resetErrors() }}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${tab === 'phone' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            {t('auth.phone')}
          </button>
        </div>

        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        {tab === 'email' && (
          <form noValidate onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                {t('auth.email')}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); clearError('email') }}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                className={inputClass(!!errors.email)}
              />
              <FieldError id="email" message={errors.email} />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                {t('auth.password')}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => { setPassword(e.target.value); clearError('password') }}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
                className={inputClass(!!errors.password)}
              />
              <FieldError id="password" message={errors.password} />
            </div>
            <Button type="submit" loading={loading}>
              {loading ? 'Connexion en cours...' : t('auth.submit_login')}
            </Button>
          </form>
        )}

        {tab === 'phone' && !otpSent && (
          <form noValidate onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                {t('auth.phone')}
              </label>
              <input
                id="phone"
                type="tel"
                placeholder="+213612345678"
                value={phone}
                onChange={e => { setPhone(e.target.value); clearError('phone') }}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? 'phone-error' : undefined}
                className={inputClass(!!errors.phone)}
              />
              <FieldError id="phone" message={errors.phone} />
            </div>
            <Button type="submit" loading={loading}>
              {t('auth.submit_login')}
            </Button>
          </form>
        )}

        {tab === 'phone' && otpSent && (
          <form noValidate onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-sm text-gray-600">{t('auth.otp_sent')}</p>
            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">
                {t('auth.enter_otp')}
              </label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={e => { setOtp(e.target.value); clearError('otp') }}
                aria-invalid={!!errors.otp}
                aria-describedby={errors.otp ? 'otp-error' : undefined}
                className={inputClass(!!errors.otp)}
              />
              <FieldError id="otp" message={errors.otp} />
            </div>
            <Button type="submit" loading={loading}>
              {t('auth.verify')}
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-gray-500 mt-6">
          {t('auth.no_account')}{' '}
          <Link to="/register" className="text-primary hover:underline">
            {t('nav.register')}
          </Link>
        </p>
      </div>
    </div>
  )
}
