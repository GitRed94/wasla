import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Send } from 'lucide-react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useUnread } from '../context/UnreadContext'
import { fetchClientNames } from '../hooks/useConversations'
import MessageBubbles from '../components/messages/MessageBubbles'

export default function Conversation() {
  const { t, i18n } = useTranslation()
  const { id } = useParams()
  const { user } = useAuth()
  const { refresh } = useUnread()
  const userId = user.id
  const navigate = useNavigate()
  const bottomRef = useRef(null)

  const [conv, setConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [clientName, setClientName] = useState(null)

  const markRead = useCallback(async () => {
    // Errors are ignored: the unread badge self-corrects on the next event.
    await supabase
      .from('messages')
      .update({ read_at: new Date().toISOString() })
      .eq('conversation_id', id)
      .neq('sender_id', userId)
      .is('read_at', null)
    refresh()
  }, [id, userId, refresh])

  useEffect(() => {
    async function fetchData() {
      const [{ data: convData }, { data: msgs }] = await Promise.all([
        supabase
          .from('conversations')
          .select('id, client_id, prestataire_id, prestataire_profiles!prestataire_id(display_name)')
          .eq('id', id)
          .single(),
        supabase
          .from('messages')
          .select('id, content, sender_id, created_at')
          .eq('conversation_id', id)
          .order('created_at', { ascending: true }),
      ])
      if (!convData) { navigate('/messages'); return }
      setConv(convData)
      setMessages(msgs ?? [])
      setLoading(false)
      markRead()
      if (convData.prestataire_id === userId) {
        const names = await fetchClientNames()
        setClientName(names[convData.id] ?? null)
      }
    }
    fetchData()
  }, [id, navigate, markRead, userId])

  useEffect(() => {
    const channel = supabase
      .channel(`conv:${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, payload => {
        setMessages(prev => {
          if (prev.some(m => m.id === payload.new.id)) return prev
          return [...prev, payload.new]
        })
        // Known limitation: also marked read at once while the tab is hidden/blurred (see ROADMAP).
        if (payload.new.sender_id !== userId) markRead()
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [id, markRead])

  useEffect(() => {
    if (typeof bottomRef.current?.scrollIntoView === 'function') {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  async function handleSend(e) {
    e.preventDefault()
    const content = text.trim()
    if (!content || sending) return
    setSending(true)
    setText('')
    await supabase.from('messages').insert({ conversation_id: id, sender_id: user.id, content })
    setSending(false)
  }

  const isClient = conv ? userId === conv.client_id : false

  if (loading) return <div className="p-8 text-center text-muted">{t('messages.loading')}</div>

  const name = isClient
    ? (conv.prestataire_profiles?.display_name || t('messages.unknown_provider'))
    : (clientName || t('dashboard.client_label'))
  const initial = Array.from(name.trim())[0]?.toUpperCase() ?? ''

  return (
    <main className="max-w-2xl mx-auto flex flex-col h-[calc(100dvh-133px)] sm:h-[calc(100dvh-69px)]">
      <div className="flex items-center gap-3 px-2 py-2 border-b border-line bg-surface shrink-0">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          className="size-11 flex items-center justify-center text-muted hover:text-text shrink-0"
        >
          <ArrowLeft size={20} className="rtl:rotate-180" />
        </button>
        <div className="size-9 rounded-full bg-header flex items-center justify-center text-primary font-display shrink-0" aria-hidden="true">
          {initial}
        </div>
        {isClient ? (
          <Link to={`/prestataire/${conv.prestataire_id}`} className="font-medium text-text truncate hover:text-primary">{name}</Link>
        ) : (
          <span className="font-medium text-text truncate">{name}</span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        <MessageBubbles messages={messages} userId={userId} lang={i18n.language} />
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-2 px-4 py-3 border-t border-line bg-surface shrink-0">
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={t('messages.type_message')}
          className="flex-1 min-w-0 min-h-11 border border-line rounded-full px-4 text-sm bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button
          type="submit"
          aria-label={t('messages.send')}
          disabled={sending || !text.trim()}
          className="size-11 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary-dark disabled:opacity-50 shrink-0"
        >
          <Send size={18} className="rtl:-scale-x-100" />
        </button>
      </form>
    </main>
  )
}
