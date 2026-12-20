import { describe, test, expect } from 'vitest'
import { normalizePhone, ALGERIA_MOBILE_REGEX } from '../data/validation'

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

  test.each(['+213512345678', '+213612345678', '+213712345678'])('%s is an Algerian mobile', n => {
    expect(ALGERIA_MOBILE_REGEX.test(n)).toBe(true)
  })

  test.each(['+212612345678', '+213212345678', '+213812345678', '+21361234567', '+2136123456789', '0612345678'])(
    '%s is not an Algerian mobile',
    n => {
      expect(ALGERIA_MOBILE_REGEX.test(n)).toBe(false)
    }
  )

  test.each(['', '   ', 'abc', '12', '+', '++213612345678'])('leaves %j unusable', input => {
    expect(normalizePhone(input)).not.toMatch(/^\+\d{7,15}$/)
  })
})
