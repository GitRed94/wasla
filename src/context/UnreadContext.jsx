import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from './AuthContext'

const fallback = { count: 0, refresh: async () => {} }
const UnreadContext = createContext(fallback)

export function UnreadProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id
  const [count, setCount] = useState(0)
  const seq = useRef(0)

  const refresh = useCallback(async () => {
    if (!userId) return
    const mySeq = ++seq.current
    try {
      const { count: c, error } = await supabase
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .is('read_at', null)
        .neq('sender_id', userId)
      if (mySeq === seq.current && !error && typeof c === 'number') setCount(c)
    } catch {
      // keep previous count
    }
  }, [userId])

  useEffect(() => {
    setCount(0)
    if (!userId) return undefined
    refresh()
    const channel = supabase
      .channel(`unread:${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => refresh())
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages' }, () => refresh())
      .subscribe()
    return () => {
      seq.current++ // invalidate in-flight requests (user change / unmount)
      supabase.removeChannel(channel)
    }
  }, [userId, refresh])

  const value = useMemo(() => ({ count, refresh }), [count, refresh])
  return <UnreadContext.Provider value={value}>{children}</UnreadContext.Provider>
}

export function useUnread() {
  return useContext(UnreadContext)
}
