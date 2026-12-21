import { describe, it, expect } from 'vitest'
import { computeCompleteness } from '../data/profileCompleteness'

describe('computeCompleteness', () => {
  it('empty input is 0 with all missing', () => {
    expect(computeCompleteness({})).toEqual({
      percent: 0,
      missing: ['bio', 'categories', 'wilaya', 'avatar', 'photos'],
    })
  })
  it('all filled is 100', () => {
    expect(computeCompleteness({ bio: 'x', categories: ['a'], wilaya: 'Alger', avatar_url: 'u', photoCount: 2 }))
      .toEqual({ percent: 100, missing: [] })
  })
  it('empty categories counts as missing', () => {
    expect(computeCompleteness({ bio: 'x', categories: [], wilaya: 'Alger', avatar_url: 'u', photoCount: 1 }).missing)
      .toEqual(['categories'])
  })
  it('3 of 5 is 60', () => {
    const r = computeCompleteness({ bio: 'x', categories: ['a'], wilaya: 'Alger' })
    expect(r.percent).toBe(60)
    expect(r.missing).toEqual(['avatar', 'photos'])
  })
  it('tolerates null input and nullish fields', () => {
    expect(computeCompleteness(null).percent).toBe(0)
    expect(computeCompleteness({ categories: null, photoCount: undefined }).percent).toBe(0)
  })
  it('whitespace-only wilaya or bio is missing', () => {
    expect(computeCompleteness({ wilaya: '   ', bio: ' \n' }).missing).toEqual(
      ['bio', 'categories', 'wilaya', 'avatar', 'photos'])
  })
})
