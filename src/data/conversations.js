function lastActivity(conv) {
  const msgs = conv?.messages
  if (Array.isArray(msgs) && msgs.length > 0) {
    return Math.max(...msgs.map(m => new Date(m.created_at).getTime()))
  }
  return new Date(conv?.created_at ?? 0).getTime()
}

export function sortConversations(conversations, byConversation) {
  const unread = byConversation ?? {}
  return [...(conversations ?? [])].sort((a, b) => {
    const ua = (unread[a.id] ?? 0) > 0 ? 1 : 0
    const ub = (unread[b.id] ?? 0) > 0 ? 1 : 0
    if (ua !== ub) return ub - ua
    return lastActivity(b) - lastActivity(a)
  })
}
