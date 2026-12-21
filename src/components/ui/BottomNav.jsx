import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Home, Search, ClipboardList, MessageCircle, User, LogIn } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useUnread } from '../../context/UnreadContext'
import UnreadBadge from './UnreadBadge'

export default function BottomNav() {
  const { t } = useTranslation()
  const { user, profile } = useAuth()
  const { count } = useUnread()
  const location = useLocation()
  const isPresta = profile?.role === 'prestataire'

  const items = [
    { key: 'home', to: '/', icon: Home, label: t('nav.home') },
    { key: 'search', to: '/search', icon: Search, label: t('nav.search') },
    user
      ? isPresta
        ? { key: 'dashboard', to: '/dashboard', icon: ClipboardList, label: t('nav.dashboard') }
        : { key: 'messages', to: '/messages', icon: MessageCircle, label: t('nav.messages') }
      : { key: 'login', to: '/login', icon: LogIn, label: t('nav.login') },
    user
      ? { key: 'profile', to: isPresta ? '/mon-profil-presta' : '/mon-profil-client', icon: User, label: t('nav.my_profile') }
      : null,
  ].filter(Boolean)

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-line flex justify-around z-40">
      {items.map(item => {
        const Icon = item.icon
        const active = location.pathname === item.to
        return (
          <Link
            key={item.key}
            to={item.to}
            className={`flex flex-col items-center gap-0.5 py-2 px-3 text-xs ${active ? 'text-primary font-bold' : 'text-muted'}`}
          >
            <span className={`relative flex h-8 w-14 items-center justify-center rounded-full ${active ? 'bg-primary text-white' : ''}`}>
              <Icon size={20} />
              {(item.key === 'dashboard' || item.key === 'messages') && (
                <UnreadBadge count={count} className="absolute -top-1.5 -end-2" />
              )}
            </span>
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
