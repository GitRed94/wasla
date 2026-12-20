import { render, screen, waitFor, act } from '@testing-library/react'
import { vi } from 'vitest'

const h = vi.hoisted(() => ({
  user: { id: 'u-1' },
  count: 3,
  handlers: [],
  channel: vi.fn(),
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

function Consumer() {
  const { count } = useUnread()
  return <div data-testid="c">{count}</div>
}

beforeEach(() => {
  h.user = { id: 'u-1' }
  h.count = 3
  h.handlers = []
  h.removeChannel.mockClear()
  h.from.mockReset()
  h.from.mockImplementation(() => ({
    select: () => ({
      is: () => ({ neq: () => Promise.resolve({ count: h.count, error: null }) }),
    }),
  }))
  const ch = {
    on: vi.fn((_t, _f, cb) => { h.handlers.push(cb); return ch }),
    subscribe: vi.fn(() => ch),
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
    await act(async () => { h.handlers[0]() })
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('4'))
  })

  it('removes the channel on unmount', async () => {
    const { unmount } = render(<UnreadProvider><Consumer /></UnreadProvider>)
    await waitFor(() => expect(screen.getByTestId('c').textContent).toBe('3'))
    unmount()
    expect(h.removeChannel).toHaveBeenCalled()
  })
})
