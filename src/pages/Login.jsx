import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import { EMAIL_REGEX } from '../data/validation'

const PHONE_REGEX = /^\+\d{7,15}$/

function authErrorKey(error) {
  return error.status === undefined || error.status >= 500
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
  const [errorField, setErrorField] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) navigate(redirect)
  }, [user, navigate, redirect])

  async function handleEmailLogin(e) {
    e.preventDefault()
    setError('')
    setErrorField('')
    const cleanEmail = email.trim()
    if (!cleanEmail) { setError(t('errors.required')); setErrorField('email'); return }
    if (!EMAIL_REGEX.test(cleanEmail)) { setError(t('errors.invalid_email')); setErrorField('email'); return }
    if (!password) { setError(t('errors.required')); setErrorField('password'); return }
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
    setErrorField('')
    if (!phone.trim()) { setError(t('errors.required')); setErrorField('phone'); return }
    if (!PHONE_REGEX.test(phone)) { setError(t('errors.invalid_phone')); setErrorField('phone'); return }
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithOtp({ phone })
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
    setErrorField('')
    if (!otp.trim()) { setError(t('errors.required')); setErrorField('otp'); return }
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
    <div className="min-h-screen flex items-center justify-center bg-surface-muted px-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-sm p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('auth.login_title')}</h1>

        <div className="flex rounded-lg overflow-hidden border border-gray-200 mb-6">
          <button
            onClick={() => setTab('email')}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${tab === 'email' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            {t('auth.email')}
          </button>
          <button
            onClick={() => setTab('phone')}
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
                onChange={e => setEmail(e.target.value)}
                aria-invalid={errorField === 'email'}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                {t('auth.password')}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                aria-invalid={errorField === 'password'}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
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
                onChange={e => setPhone(e.target.value)}
                aria-invalid={errorField === 'phone'}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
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
                onChange={e => setOtp(e.target.value)}
                aria-invalid={errorField === 'otp'}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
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
