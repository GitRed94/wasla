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
  h.from.mockReset()
  h.from.mockImplementation(() => ({
    select: () => ({
      is: () => ({ neq: () => Promise.resolve({ count: h.count, error: null }) }),
    }),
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
      select: () => ({ is: () => ({ neq: () => Promise.resolve({ count: null, error: { message: 'x' } }) }) }),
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
    await act(async () => { resolvers[1]({ count: 9, error: null }) })
    await act(async () => { resolvers[0]({ count: 1, error: null }) })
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
    await act(async () => { resolveA({ count: 7, error: null }) })
    expect(screen.getByTestId('c').textContent).toBe('0')
  })
})
