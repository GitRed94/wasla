import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LogOut, Search } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import LanguageSwitcher from '../ui/LanguageSwitcher'
import BottomNav from '../ui/BottomNav'
import Logo from '../ui/Logo'
import Skeleton from '../ui/Skeleton'
import UnreadBadge from '../ui/UnreadBadge'
import { useUnread } from '../../context/UnreadContext'
import { getNavItems, isItemActive } from '../ui/navItems'

export default function Navbar() {
  const { t } = useTranslation()
  const { user, profile, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const { count } = useUnread()
  const location = useLocation()
  const { state, items } = getNavItems({ user, profile, loading, t })
  const byKey = Object.fromEntries(items.map(i => [i.key, i]))
  const linkClass = (item) =>
    `text-sm inline-flex items-center min-h-[44px] border-b-2 ${isItemActive(item, location.pathname) ? 'text-primary font-semibold border-primary' : 'text-text hover:text-primary border-transparent'}`
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    if (user) setSigningOut(false)
  }, [user])

  async function handleSignOut() {
    setSigningOut(true)
    await signOut()
    navigate('/')
  }

  return (
    <>
      <nav className="hidden sm:block bg-header border-b border-line">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-5 py-3">
        <Link to="/" className="shrink-0"><Logo /></Link>

        <div className="flex items-center gap-4 shrink-0">
          <LanguageSwitcher />
          <Link to="/search" className={linkClass(byKey.search)}>
            <Search size={16} className="me-1" /> {t('nav.search')}
          </Link>

          {user ? (
            <>
              {byKey.messages && (
                <Link to="/messages" className={linkClass(byKey.messages)}>
                  {t('nav.messages')}
                  <UnreadBadge count={count} className="ms-1" />
                </Link>
              )}
              {byKey.profile && (
                <Link to={byKey.profile.to} className={linkClass(byKey.profile)}>
                  {t('nav.my_profile')}
                </Link>
              )}
              {state === 'loading' && (
                <>
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-20" />
                </>
              )}
              <button
                onClick={handleSignOut}
                disabled={signingOut}
                title={t('nav.logout')}
                className="text-muted hover:text-red-600 disabled:opacity-50 flex items-center gap-1 text-sm"
              >
                {signingOut
                  ? <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  : <LogOut size={16} />
                }
                {t('nav.logout')}
              </button>
            </>
          ) : state === 'guest' ? (
            <>
              <Link to="/login" className="inline-flex min-h-[44px] items-center rounded-full border-2 border-primary px-5 text-sm font-semibold text-primary hover:bg-surface">
                {t('nav.login')}
              </Link>
              <Link to="/register" className="inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-dark">
                {t('nav.register')}
              </Link>
            </>
          ) : (
            <>
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </>
          )}
        </div>
      </div>
      </nav>

      <div data-testid="mobile-header" className="sm:hidden bg-header border-b border-line">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/"><Logo /></Link>
        <div className="flex items-center gap-2">
          {user && (
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              aria-label={t('nav.logout')}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-muted hover:text-red-600 disabled:opacity-50"
            >
              <LogOut size={20} />
            </button>
          )}
          <LanguageSwitcher />
          {state === 'guest' && (
            <Link to="/login" className="inline-flex min-h-[44px] items-center rounded-full border-2 border-primary px-4 max-[359px]:px-3 whitespace-nowrap text-sm font-semibold text-primary">
              {t('nav.login')}
            </Link>
          )}
        </div>
      </div>
      </div>

      <BottomNav />
    </>
  )
}
