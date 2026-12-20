import { render, screen, waitFor, act } from '@testing-library/react'
import { vi } from 'vitest'

const h = vi.hoisted(() => ({
  user: { id: 'u-1' },
  count: 3,
  handlers: [],
  subscribeCb: null,
  channel: vi.fn(),
  channelOn: vi.fn(),
  removeChannel: vi.fn(),
  from: vi.fn(),
  q: { select: [], is: [], neq: [] },
}))

vi.mock('../supabaseClient', () => ({
  supabase: {
    from: (...a) => h.from(...a),
    channel: (...a) => h.channel(...a),
    removeChannel: (...a) => h.removeChannel(...a),
  },
}))
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: h.user }) }))

import { UnreadProvider, useUnread } from '../context/UnreadContext'

const rowsOf = (n) => Array.from({ length: n }, () => ({ conversation_id: 'a' }))
const other = { new: { sender_id: 'u-2' } }
const own = { new: { sender_id: 'u-1' } }
let ctx
function Consumer() {
  ctx = useUnread()
  return <div data-testid="c">{ctx.count}</div>
}

beforeEach(() => {
  h.user = { id: 'u-1' }
  h.count = 3
  h.handlers = []
  h.subscribeCb = null
  h.channelOn.mockClear()
  h.removeChannel.mockClear()
  h.q = { select: [], is: [], neq: [] }
  h.rows = null
  h.from.mockReset()
  h.from.mockImplementation(() => ({
    select: (...a) => {
      h.q.select.push(a)
      return {
        is: (...b) => {
          h.q.is.push(b)
          return {
            neq: (...c) => {
              h.q.neq.push(c)
              return Promise.resolve({ data: h.rows ?? rowsOf(h.count), error: null })
            },
          }
        },
      }
    },
  }))
  const ch = {
    on: (...a) => { h.channelOn(...a); h.handlers.push(a[2]); return ch },
    subscribe: vi.fn((cb) => { h.subscribeCb = cb; return ch }),
  }
  h.channel.mockReset()
  h.channel.mockReturnValue(ch)
})

describe('UnreadProvider', () => {
  it('renders the unread count for a logged-in user', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
  })

  it('does nothing without a user', () => {
    h.user = null
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    expect(screen.getByTestId('c').textContent).toBe('0')
    expect(h.from).not.toHaveBeenCalled()
    expect(h.channel).not.toHaveBeenCalled()
  })

  it('refreshes on realtime event', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    h.count = 4
    await act(async () => { h.handlers[0](other) })
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('4'))
  })

  it('removes the channel on unmount', async () => {
    const { unmount } = render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    unmount()
    expect(h.removeChannel).toHaveBeenCalled()
  })

  it('keeps the previous count when the query errors', async () => {
    const { rerender } = render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    h.from.mockImplementation(() => ({
      select: () => ({ is: () => ({ neq: () => Promise.resolve({ data: null, error: { message: 'x' } }) }) }),
    }))
    await act(async () => { h.handlers[0](other) })
    await new Promise((r) => setTimeout(r, 300))
    rerender(<UnreadProvider><Consumer /></UnreadProvider>)
    expect(screen.getByTestId('c').textContent).toBe('3')
  })

  it('resets to 0 when the user becomes null', async () => {
    const { rerender } = render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    h.user = null
    rerender(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('0'))
  })

  it('useUnread outside a provider returns defaults', async () => {
    let val
    function Probe() { val = useUnread(); return null }
    render(<Probe />)
    expect(val.count).toBe(0)
    expect(val.byConversation).toEqual({})
    expect(val.version).toBe(0)
    await expect(val.refresh()).resolves.toBeUndefined()
  })

  it('registers INSERT and UPDATE handlers that each refresh', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const events = h.channelOn.mock.calls.map((c) => c[1].event)
    expect(events).toEqual(['INSERT', 'UPDATE'])
    let calls = h.from.mock.calls.length
    await act(async () => { h.handlers[0](other) })
    await waitFor(() => expect(h.from.mock.calls.length).toBe(calls + 1))
    calls = h.from.mock.calls.length
    await act(async () => { h.handlers[1](other) })
    await waitFor(() => expect(h.from.mock.calls.length).toBe(calls + 1))
  })

  it('skips the refresh for my own messages (INSERT and UPDATE)', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const calls = h.from.mock.calls.length
    await act(async () => { h.handlers[0](own); h.handlers[1](own) })
    await new Promise((r) => setTimeout(r, 350))
    expect(h.from.mock.calls.length).toBe(calls)
  })

  it('coalesces a burst of events into one count query', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const calls = h.from.mock.calls.length
    await act(async () => { for (let i = 0; i < 10; i++) h.handlers[1](other) })
    expect(h.from.mock.calls.length).toBe(calls)
    await new Promise((r) => setTimeout(r, 350))
    expect(h.from.mock.calls.length).toBe(calls + 1)
  })

  it('does not fire a pending debounced refresh after unmount', async () => {
    const { unmount } = render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const calls = h.from.mock.calls.length
    await act(async () => { h.handlers[0](other) })
    unmount()
    await new Promise((r) => setTimeout(r, 350))
    expect(h.from.mock.calls.length).toBe(calls)
  })

  it('refresh() called directly runs immediately (not debounced)', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const calls = h.from.mock.calls.length
    await act(async () => { ctx.refresh() })
    expect(h.from.mock.calls.length).toBe(calls + 1)
  })

  it('resyncs when the channel reports SUBSCRIBED', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const calls = h.from.mock.calls.length
    h.count = 5
    await act(async () => { h.subscribeCb('CHANNEL_ERROR') })
    expect(h.from.mock.calls.length).toBe(calls)
    await act(async () => { h.subscribeCb('SUBSCRIBED') })
    expect(h.from.mock.calls.length).toBe(calls + 1)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('5'))
  })

  it('ignores an older response resolving after a newer one', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const resolvers = []
    h.from.mockImplementation(() => ({
      select: () => ({ is: () => ({ neq: () => new Promise((r) => resolvers.push(r)) }) }),
    }))
    await act(async () => { ctx.refresh(); ctx.refresh() })
    await act(async () => { resolvers[1]({ data: rowsOf(9), error: null }) })
    await act(async () => { resolvers[0]({ data: rowsOf(1), error: null }) })
    expect(screen.getByTestId('c').textContent).toBe('9')
  })

  it('ignores a response for a previous user after logout', async () => {
    let resolveA
    h.from.mockImplementation(() => ({
      select: () => ({ is: () => ({ neq: () => new Promise((r) => { resolveA = r }) }) }),
    }))
    const { rerender } = render(<UnreadProvider><Consumer /></UnreadProvider>)
    h.user = null
    rerender(<UnreadProvider><Consumer /></UnreadProvider>)
    await act(async () => { resolveA({ data: rowsOf(7), error: null }) })
    expect(screen.getByTestId('c').textContent).toBe('0')
  })

  it('builds byConversation and the total from message rows', async () => {
    h.rows = [{ conversation_id: 'a' }, { conversation_id: 'a' }, { conversation_id: 'b' }]
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    expect(ctx.byConversation).toEqual({ a: 2, b: 1 })
  })

  it('selects conversation_id rows (no head) filtered to unread messages from others', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    expect(h.q.select[0]).toEqual(['conversation_id'])
    expect(h.q.is[0]).toEqual(['read_at', null])
    expect(h.q.neq[0]).toEqual(['sender_id', 'u-1'])
  })

  it('keeps byConversation when the query returns non-array data', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    h.rows = 'nope'
    await act(async () => { ctx.refresh() })
    expect(ctx.byConversation).toEqual({ a: 3 })
    expect(screen.getByTestId('c').textContent).toBe('3')
  })

  it('bumps version and refreshes counts for an event from another user', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const v = ctx.version
    const calls = h.from.mock.calls.length
    await act(async () => { h.handlers[0](other) })
    await waitFor(() => expect(ctx.version).toBe(v + 1))
    expect(h.from.mock.calls.length).toBe(calls + 1)
  })

  it('bumps version but does not query counts for my own INSERT/UPDATE', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const v = ctx.version
    const calls = h.from.mock.calls.length
    await act(async () => { h.handlers[0](own); h.handlers[1](own) })
    await waitFor(() => expect(ctx.version).toBe(v + 1))
    await new Promise((r) => setTimeout(r, 300))
    expect(ctx.version).toBe(v + 1)
    expect(h.from.mock.calls.length).toBe(calls)
  })

  it('a burst of events produces one version bump after the debounce', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const v = ctx.version
    await act(async () => { for (let i = 0; i < 10; i++) h.handlers[1](i % 2 ? own : other) })
    expect(ctx.version).toBe(v)
    await new Promise((r) => setTimeout(r, 350))
    expect(ctx.version).toBe(v + 1)
  })

  it('a burst mixing own and other events still refreshes counts once', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const calls = h.from.mock.calls.length
    await act(async () => { h.handlers[0](other); h.handlers[0](own) })
    await new Promise((r) => setTimeout(r, 350))
    expect(h.from.mock.calls.length).toBe(calls + 1)
  })

  it('logout resets byConversation to {} and version never decreases', async () => {
    const { rerender } = render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    await act(async () => { h.handlers[0](other) })
    await waitFor(() => expect(ctx.version).toBe(1))
    h.user = null
    rerender(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(ctx.byConversation).toEqual({}))
    expect(ctx.count).toBe(0)
    expect(ctx.version).toBe(1)
  })

  it('keeps refresh identity stable across count changes', async () => {
    render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    const first = ctx.refresh
    h.count = 5
    await act(async () => { ctx.refresh() })
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('5'))
    expect(ctx.refresh).toBe(first)
  })
})
