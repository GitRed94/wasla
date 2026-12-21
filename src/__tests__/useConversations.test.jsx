import { renderHook, waitFor } from '@testing-library/react'
import { vi } from 'vitest'
import { useConversations, fetchClientNames } from '../hooks/useConversations'

const h = vi.hoisted(() => ({
  unread: { byConversation: {}, version: 0 },
  orArg: null,
  queue: [],
  rpc: null,
}))

vi.mock('../context/UnreadContext', () => ({ useUnread: () => h.unread }))
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u-1' } }) }))
vi.mock('../supabaseClient', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        or: (arg) => {
          h.orArg = arg
          return { order: () => h.queue.shift()() }
        },
      }),
    }),
    rpc: (...a) => h.rpc(...a),
  },
}))

const conv = (id, name) => ({
  id, client_id: 'u-1', prestataire_id: 'p', created_at: '2026-06-01T09:00:00Z',
  prestataire_profiles: { display_name: name, avatar_url: null, categories: [] }, messages: [],
})

beforeEach(() => {
  h.unread = { byConversation: {}, version: 0 }
  h.orArg = null
  h.queue = [() => Promise.resolve({ data: [conv('c1', 'Karim')], error: null })]
  h.rpc = () => Promise.resolve({ data: [], error: null })
})

test('uses or filter and returns rows', async () => {
  const { result } = renderHook(() => useConversations())
  expect(result.current.loading).toBe(true)
  await waitFor(() => expect(result.current.loading).toBe(false))
  expect(h.orArg).toBe('client_id.eq.u-1,prestataire_id.eq.u-1')
  expect(result.current.rows[0].otherName).toBe('Karim')
  expect(result.current.error).toBe(false)
})

test('rpc error swallowed', async () => {
  h.queue = [() => Promise.resolve({ data: [{ ...conv('c2', 'X'), client_id: 'k', prestataire_id: 'u-1' }], error: null })]
  h.rpc = () => Promise.resolve({ data: null, error: { message: 'no function' } })
  const { result } = renderHook(() => useConversations())
  await waitFor(() => expect(result.current.loading).toBe(false))
  expect(result.current.rows).toHaveLength(1)
  expect(result.current.rows[0].otherName).toBeNull()
})

test('rpc names are used for prestataire rows', async () => {
  h.queue = [() => Promise.resolve({ data: [{ ...conv('c2', 'X'), client_id: 'k', prestataire_id: 'u-1' }], error: null })]
  h.rpc = () => Promise.resolve({ data: [{ conversation_id: 'c2', first_name: 'Sara' }], error: null })
  const { result } = renderHook(() => useConversations())
  await waitFor(() => expect(result.current.loading).toBe(false))
  expect(result.current.rows[0].otherName).toBe('Sara')
})

test('stale response does not overwrite newer one', async () => {
  let resolveFirst
  h.queue = [
    () => new Promise(res => { resolveFirst = res }),
    () => Promise.resolve({ data: [conv('new', 'Newer')], error: null }),
  ]
  const { result, rerender } = renderHook(() => useConversations())
  h.unread = { byConversation: {}, version: 1 }
  rerender()
  await waitFor(() => expect(result.current.rows[0]?.id).toBe('new'))
  resolveFirst({ data: [conv('old', 'Older')], error: null })
  await new Promise(r => setTimeout(r, 20))
  expect(result.current.rows[0].id).toBe('new')
})

test('query error sets error flag', async () => {
  h.queue = [() => Promise.resolve({ data: null, error: { message: 'x' } })]
  const { result } = renderHook(() => useConversations())
  await waitFor(() => expect(result.current.loading).toBe(false))
  expect(result.current.error).toBe(true)
  expect(result.current.rows).toEqual([])
})

describe('fetchClientNames', () => {
  test('maps non-empty names only', async () => {
    h.rpc = () => Promise.resolve({ data: [
      { conversation_id: 'a', first_name: 'Sara' },
      { conversation_id: 'b', first_name: null },
      { conversation_id: 'c', first_name: '' },
    ], error: null })
    expect(await fetchClientNames()).toEqual({ a: 'Sara' })
  })
  test('never throws', async () => {
    h.rpc = () => { throw new Error('boom') }
    expect(await fetchClientNames()).toEqual({})
    h.rpc = () => Promise.reject(new Error('boom'))
    expect(await fetchClientNames()).toEqual({})
  })
})
