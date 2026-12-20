import { describe, test, expect } from 'vitest'
import { normalizePhone } from '../data/validation'

describe('normalizePhone', () => {
  test.each([
    ['+213612345678', '+213612345678'],
    ['00213612345678', '+213612345678'],
    ['0612345678', '+213612345678'],
    ['612345678', '+213612345678'],
    ['213612345678', '+213612345678'],
    ['  +213 612-34.56 78 ', '+213612345678'],
    ['(0) 612 345 678', '+213612345678'],
    ['00212612345678', '+212612345678'],
    ['+212612345678', '+212612345678'],
  ])('%s -> %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected)
  })

  test.each(['', '   ', 'abc', '12', '+', '++213612345678'])('leaves %j unusable', input => {
    expect(normalizePhone(input)).not.toMatch(/^\+\d{7,15}$/)
  })
})
