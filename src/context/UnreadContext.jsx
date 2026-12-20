import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from './AuthContext'

const fallback = { count: 0, byConversation: {}, version: 0, refresh: async () => {} }
const UnreadContext = createContext(fallback)

export function UnreadProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id
  const [byConversation, setByConversation] = useState({})
  const [version, setVersion] = useState(0)
  const seq = useRef(0)
  const timer = useRef(null)

  const refresh = useCallback(async () => {
    if (!userId) return
    const mySeq = ++seq.current
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('conversation_id')
        .is('read_at', null)
        .neq('sender_id', userId)
      if (mySeq === seq.current && !error && Array.isArray(data)) {
        const map = {}
        for (const row of data) map[row.conversation_id] = (map[row.conversation_id] || 0) + 1
        setByConversation(map)
      }
    } catch {
      // keep previous counts
    }
  }, [userId])

  useEffect(() => {
    setByConversation({})
    if (!userId) return undefined
    refresh()
    // Bursts (one UPDATE per row when a conversation is marked read) are
    // coalesced. Every event bumps `version` (list previews change), but my own
    // messages never change my unread counts, so they alone skip the query.
    let needsRefresh = false
    const onChange = (payload) => {
      if (payload?.new?.sender_id !== userId) needsRefresh = true
      clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        const doRefresh = needsRefresh
        needsRefresh = false
        setVersion((v) => v + 1)
        if (doRefresh) refresh()
      }, 200)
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

  const count = useMemo(
    () => Object.values(byConversation).reduce((a, n) => a + n, 0),
    [byConversation],
  )
  const value = useMemo(
    () => ({ count, byConversation, version, refresh }),
    [count, byConversation, version, refresh],
  )
  return <UnreadContext.Provider value={value}>{children}</UnreadContext.Provider>
}

export function useUnread() {
  return useContext(UnreadContext)
}
