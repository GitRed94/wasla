import { describe, it, expect } from 'vitest'
import { renderHook, render, screen, act } from '@testing-library/react'
import useFieldErrors from '../hooks/useFieldErrors'

describe('useFieldErrors', () => {
  it('validate returns false and stores only entries with a message', () => {
    const { result } = renderHook(() => useFieldErrors())
    let ok
    act(() => { ok = result.current.validate([['email', 'Requis'], ['password', null]]) })
    expect(ok).toBe(false)
    expect(result.current.errors).toEqual({ email: 'Requis' })
  })

  it('validate returns true and empties errors when nothing is invalid', () => {
    const { result } = renderHook(() => useFieldErrors())
    act(() => { result.current.validate([['email', 'Requis']]) })
    let ok
    act(() => { ok = result.current.validate([['email', null]]) })
    expect(ok).toBe(true)
    expect(result.current.errors).toEqual({})
  })

  it('clearError removes only that key', () => {
    const { result } = renderHook(() => useFieldErrors())
    act(() => { result.current.validate([['email', 'A'], ['password', 'B']]) })
    act(() => { result.current.clearError('email') })
    expect(result.current.errors).toEqual({ password: 'B' })
  })

  it('resetErrors empties errors', () => {
    const { result } = renderHook(() => useFieldErrors())
    act(() => { result.current.validate([['email', 'A']]) })
    act(() => { result.current.resetErrors() })
    expect(result.current.errors).toEqual({})
  })

  it('focuses the first invalid field in entries order', () => {
    function Form() {
      const { validate } = useFieldErrors()
      return (
        <div>
          <input id="a" /><input id="b" />
          <button onClick={() => validate([['b', 'x'], ['a', 'y']])}>go</button>
        </div>
      )
    }
    render(<Form />)
    act(() => { screen.getByText('go').click() })
    expect(document.activeElement.id).toBe('b')
  })
})
