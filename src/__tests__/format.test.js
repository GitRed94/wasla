import { describe, it, expect } from 'vitest'
import { formatShortDate, formatTime, formatRelative, dayKey } from '../data/format'

describe('format helpers', () => {
  it('formatShortDate localizes the month', () => {
    expect(formatShortDate('2026-12-21T10:00:00Z', 'fr')).toContain('déc')
    expect(formatShortDate('2026-12-21T10:00:00Z', 'en')).toContain('Dec')
    expect(formatShortDate('2026-12-21T10:00:00Z', 'ar')).not.toMatch(/[A-Za-z]/)
  })
  it('formatTime returns HH:mm', () => {
    expect(formatTime('2026-12-21T10:05:00Z', 'fr')).toMatch(/^\d{2}:\d{2}$/)
  })
  it('formatRelative picks time, weekday or short date', () => {
    const now = new Date(2026, 11, 21, 15, 0, 0)
    expect(formatRelative(new Date(2026, 11, 21, 9, 5).toISOString(), 'fr', now)).toMatch(/^\d{2}:\d{2}$/)
    const three = formatRelative(new Date(2026, 11, 18, 9, 5).toISOString(), 'en', now)
    expect(three).toMatch(/^[A-Za-z]+\.?$/)
    expect(formatRelative(new Date(2026, 11, 1, 9, 5).toISOString(), 'en', now)).toBe(
      formatShortDate(new Date(2026, 11, 1, 9, 5).toISOString(), 'en'),
    )
  })
  it('returns empty string for invalid input', () => {
    for (const fn of [formatShortDate, formatTime, formatRelative]) {
      expect(fn(null, 'fr')).toBe('')
      expect(fn('nope', 'fr')).toBe('')
    }
  })
  it('dayKey groups the same local day', () => {
    const a = new Date(2026, 11, 21, 1, 0).toISOString()
    const b = new Date(2026, 11, 21, 23, 0).toISOString()
    expect(dayKey(a)).toBe(dayKey(b))
    expect(dayKey(a)).toBe('2026-12-21')
    expect(dayKey(null)).toBe('')
  })
})
