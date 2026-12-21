import { useState, useEffect, useRef, useMemo } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useUnread } from '../context/UnreadContext'
import { buildConversationRows } from '../data/conversationRows'

export async function fetchClientNames() {
  try {
    const { data, error } = await supabase.rpc('conversation_client_names')
    if (error || !Array.isArray(data)) return {}
    const map = {}
    for (const r of data) {
      if (r?.conversation_id && typeof r.first_name === 'string' && r.first_name.trim()) {
        map[r.conversation_id] = r.first_name
      }
    }
    return map
  } catch {
    return {}
  }
}

export function useConversations() {
  const { user } = useAuth()
  const { byConversation, version } = useUnread()
  const [conversations, setConversations] = useState([])
  const [clientNames, setClientNames] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const requestId = useRef(0)
  const uid = user?.id

  useEffect(() => {
    const id = ++requestId.current
    async function load() {
      const [res, names] = await Promise.all([
        supabase
          .from('conversations')
          .select(`
            id, client_id, prestataire_id, created_at,
            prestataire_profiles ( display_name, avatar_url, categories ),
            messages ( id, content, created_at, sender_id )
          `)
          .or(`client_id.eq.${uid},prestataire_id.eq.${uid}`)
          .order('created_at', { ascending: false }),
        fetchClientNames(),
      ])
      if (id !== requestId.current) return
      setConversations(res.data ?? [])
      setClientNames(names)
      setError(!!res.error)
      setLoading(false)
    }
    load().catch(() => {
      if (id !== requestId.current) return
      setError(true)
      setLoading(false)
    })
    return () => { requestId.current++ }
  }, [uid, version])

  const rows = useMemo(
    () => buildConversationRows({ conversations, userId: uid, clientNames, byConversation }),
    [conversations, uid, clientNames, byConversation],
  )

  return { rows, loading, error }
}
