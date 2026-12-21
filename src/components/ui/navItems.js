import { Home, Search, MessageCircle, User, LogIn } from 'lucide-react'

export function getNavItems({ user, profile, loading = false, t }) {
  const home = { key: 'home', to: '/', icon: Home, label: t('nav.home') }
  const search = { key: 'search', to: '/search', icon: Search, label: t('nav.search') }

  if (loading && !user) {
    return { state: 'loading', items: [home, search, { key: 'skeleton-1' }, { key: 'skeleton-2' }] }
  }
  if (!user) {
    return { state: 'guest', items: [home, search, { key: 'login', to: '/login', icon: LogIn, label: t('nav.login') }] }
  }
  if (!profile) {
    return { state: 'loading', items: [home, search, { key: 'skeleton-1' }, { key: 'skeleton-2' }] }
  }
  const isPresta = profile.role === 'prestataire'
  return {
    state: isPresta ? 'prestataire' : 'client',
    items: [
      home,
      search,
      { key: 'messages', to: '/messages', icon: MessageCircle, label: t('nav.messages') },
      {
        key: 'profile',
        to: isPresta ? '/mon-profil-presta' : '/mon-profil-client',
        icon: User,
        label: t('nav.my_profile'),
      },
    ],
  }
}

export function isItemActive(item, pathname) {
  if (!item.to) return false
  if (item.to === '/') return pathname === '/'
  return pathname === item.to || pathname.startsWith(item.to + '/')
}
