import { sortConversations } from './conversations'

function lastMessage(msgs) {
  if (!Array.isArray(msgs) || msgs.length === 0) return null
  return [...msgs].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
}

export function buildConversationRows({ conversations, userId, clientNames = {}, byConversation = {} }) {
  const names = clientNames ?? {}
  const unreadMap = byConversation ?? {}
  const rows = (conversations ?? []).map(conv => {
    const isClient = conv.client_id === userId
    const presta = conv.prestataire_profiles ?? null
    const last = lastMessage(conv.messages)
    return {
      id: conv.id,
      otherName: isClient ? (presta?.display_name ?? null) : (names[conv.id] ?? null),
      categoryKey: isClient ? (presta?.categories?.[0] ?? null) : null,
      avatarUrl: isClient ? (presta?.avatar_url ?? null) : null,
      preview: last?.content ?? '',
      lastAt: last?.created_at ?? conv.created_at ?? null,
      unread: unreadMap[conv.id] ?? 0,
      role: isClient ? 'client' : 'prestataire',
      _conv: conv,
    }
  })
  const order = sortConversations(rows.map(r => r._conv), unreadMap).map(c => c.id)
  return order.map(id => {
    const { _conv, ...row } = rows.find(r => r.id === id)
    return row
  })
}
