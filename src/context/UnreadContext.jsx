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
  const timer = useRef(null)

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
    // Own messages never change my unread count; bursts (one UPDATE per row
    // when a conversation is marked read) are coalesced into one query.
    const onChange = (payload) => {
      if (payload?.new?.sender_id === userId) return
      clearTimeout(timer.current)
      timer.current = setTimeout(refresh, 200)
    }
    const channel = supabase
      .channel(`unread:${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, onChange)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages' }, onChange)
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') refresh() // initial subscribe and resync after a drop
      })
    return () => {
      clearTimeout(timer.current)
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
