import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from './AuthContext'

const fallback = { count: 0, refresh: async () => {} }
const UnreadContext = createContext(fallback)

export function UnreadProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id
  const [count, setCount] = useState(0)

  const refresh = useCallback(async () => {
    if (!userId) return
    try {
      const { count: c, error } = await supabase
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .is('read_at', null)
        .neq('sender_id', userId)
      if (!error && typeof c === 'number') setCount(c)
    } catch {
      // keep previous count
    }
  }, [userId])

  useEffect(() => {
    if (!userId) {
      setCount(0)
      return undefined
    }
    refresh()
    const channel = supabase
      .channel(`unread:${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => refresh())
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages' }, () => refresh())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [userId, refresh])

  const value = useMemo(() => ({ count, refresh }), [count, refresh])
  return <UnreadContext.Provider value={value}>{children}</UnreadContext.Provider>
}

export function useUnread() {
  return useContext(UnreadContext)
}
