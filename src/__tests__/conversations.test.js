import { sortConversations } from '../data/conversations'

const conv = (id, created_at, messages) => ({ id, created_at, messages })

test('unread conversations come first, then by last message time desc', () => {
  const a = conv('a', '2026-01-01T00:00:00Z', [{ created_at: '2026-01-05T00:00:00Z' }])
  const b = conv('b', '2026-01-01T00:00:00Z', [{ created_at: '2026-01-09T00:00:00Z' }])
  const c = conv('c', '2026-01-01T00:00:00Z', [{ created_at: '2026-01-02T00:00:00Z' }])
  const d = conv('d', '2026-01-01T00:00:00Z', [{ created_at: '2026-01-03T00:00:00Z' }])
  const out = sortConversations([a, b, c, d], { c: 2, d: 1 })
  expect(out.map(x => x.id)).toEqual(['d', 'c', 'b', 'a'])
})

test('uses max created_at over messages, not array order', () => {
  const a = conv('a', '2026-01-01T00:00:00Z', [{ created_at: '2026-01-09T00:00:00Z' }, { created_at: '2026-01-01T00:00:00Z' }])
  const b = conv('b', '2026-01-01T00:00:00Z', [{ created_at: '2026-01-05T00:00:00Z' }])
  expect(sortConversations([b, a], {}).map(x => x.id)).toEqual(['a', 'b'])
})

test('falls back to created_at when messages is empty or undefined', () => {
  const a = conv('a', '2026-01-10T00:00:00Z', [])
  const b = conv('b', '2026-01-08T00:00:00Z', undefined)
  const c = conv('c', '2026-01-09T00:00:00Z', [{ created_at: '2026-01-02T00:00:00Z' }])
  expect(sortConversations([b, c, a], {}).map(x => x.id)).toEqual(['a', 'b', 'c'])
})

test('does not mutate the input and returns a new array', () => {
  const input = [conv('a', '2026-01-01T00:00:00Z', []), conv('b', '2026-01-02T00:00:00Z', [])]
  const copy = [...input]
  const out = sortConversations(input, { a: 1 })
  expect(out).not.toBe(input)
  expect(input).toEqual(copy)
  expect(input[0].id).toBe('a')
})

test('tolerates undefined inputs and is stable on ties', () => {
  expect(sortConversations(undefined, undefined)).toEqual([])
  const a = conv('a', '2026-01-01T00:00:00Z', [])
  const b = conv('b', '2026-01-01T00:00:00Z', [])
  expect(sortConversations([a, b], undefined).map(x => x.id)).toEqual(['a', 'b'])
})
