import { buildConversationRows } from '../data/conversationRows'

const clientConv = {
  id: 'c1', client_id: 'me', prestataire_id: 'p1', created_at: '2026-06-01T09:00:00Z',
  prestataire_profiles: { display_name: 'Karim', avatar_url: 'a.png', categories: ['plombier', 'x'] },
  messages: [
    { id: 'm1', content: 'old', created_at: '2026-06-02T09:00:00Z', sender_id: 'me' },
    { id: 'm2', content: 'new', created_at: '2026-06-03T09:00:00Z', sender_id: 'p1' },
  ],
}
const prestaConv = {
  id: 'c2', client_id: 'k1', prestataire_id: 'me', created_at: '2026-06-05T09:00:00Z',
  prestataire_profiles: { display_name: 'Me', avatar_url: null, categories: [] },
  messages: [],
}

test('client viewpoint', () => {
  const [r] = buildConversationRows({ conversations: [clientConv], userId: 'me' })
  expect(r).toEqual({
    id: 'c1', otherName: 'Karim', categoryKey: 'plombier', avatarUrl: 'a.png',
    preview: 'new', lastAt: '2026-06-03T09:00:00Z', unread: 0, role: 'client',
  })
})

test('prestataire viewpoint with and without client names', () => {
  const [a] = buildConversationRows({ conversations: [prestaConv], userId: 'me', clientNames: { c2: 'Sara' } })
  expect(a.otherName).toBe('Sara')
  expect(a.role).toBe('prestataire')
  const [b] = buildConversationRows({ conversations: [prestaConv], userId: 'me' })
  expect(b.otherName).toBeNull()
})

test('no messages: empty preview and created_at', () => {
  const [r] = buildConversationRows({ conversations: [prestaConv], userId: 'me' })
  expect(r.preview).toBe('')
  expect(r.lastAt).toBe('2026-06-05T09:00:00Z')
})

test('unread count from byConversation', () => {
  const [r] = buildConversationRows({ conversations: [clientConv], userId: 'me', byConversation: { c1: 3 } })
  expect(r.unread).toBe(3)
})

test('sorts unread first then latest activity', () => {
  const rows = buildConversationRows({ conversations: [prestaConv, clientConv], userId: 'me' })
  expect(rows.map(r => r.id)).toEqual(['c2', 'c1'])
  const rows2 = buildConversationRows({ conversations: [prestaConv, clientConv], userId: 'me', byConversation: { c1: 1 } })
  expect(rows2.map(r => r.id)).toEqual(['c1', 'c2'])
})

test('tolerates null prestataire_profiles', () => {
  const [r] = buildConversationRows({ conversations: [{ ...clientConv, prestataire_profiles: null }], userId: 'me' })
  expect(r.otherName).toBeNull()
  expect(r.categoryKey).toBeNull()
  expect(r.avatarUrl).toBeNull()
})
