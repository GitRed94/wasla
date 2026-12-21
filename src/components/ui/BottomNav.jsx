import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import { useUnread } from '../../context/UnreadContext'
import UnreadBadge from './UnreadBadge'
import Skeleton from './Skeleton'
import { getNavItems, isItemActive } from './navItems'

export default function BottomNav() {
  const { t } = useTranslation()
  const { user, profile, loading } = useAuth()
  const { count } = useUnread()
  const location = useLocation()
  const { items } = getNavItems({ user, profile, loading, t })

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-line flex justify-around z-40">
      {items.map(item => {
        if (!item.to) {
          return (
            <div key={item.key} aria-hidden="true" className="flex items-center justify-center py-2 px-3 min-h-[44px]">
              <Skeleton className="h-8 w-14 !rounded-full" />
            </div>
          )
        }
        const Icon = item.icon
        const active = isItemActive(item, location.pathname)
        return (
          <Link
            key={item.key}
            to={item.to}
            className={`flex flex-col items-center gap-0.5 py-2 px-3 text-xs ${active ? 'text-primary font-bold' : 'text-muted'}`}
          >
            <span className={`relative flex h-8 w-14 items-center justify-center rounded-full ${active ? 'bg-primary text-white' : ''}`}>
              <Icon size={20} />
              {item.key === 'messages' && (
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
