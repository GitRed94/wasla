import { describe, it, expect } from 'vitest'
import fr from '../locales/fr.json'
import en from '../locales/en.json'
import ar from '../locales/ar.json'

const locales = { fr, en, ar }

function flatten(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [[`${prefix}${k}`, v]]
  )
}

const keysOf = (loc, ns) => Object.keys(loc[ns] || {}).sort()

describe('locale files', () => {
  it('fr, en and ar share the same home.* keys', () => {
    expect(keysOf(en, 'home')).toEqual(keysOf(fr, 'home'))
    expect(keysOf(ar, 'home')).toEqual(keysOf(fr, 'home'))
    expect(keysOf(fr, 'home').length).toBeGreaterThan(0)
  })

  it('fr, en and ar share the same clusters.* and common.* keys', () => {
    for (const ns of ['clusters', 'common']) {
      expect(keysOf(en, ns)).toEqual(keysOf(fr, ns))
      expect(keysOf(ar, ns)).toEqual(keysOf(fr, ns))
      expect(keysOf(fr, ns).length).toBeGreaterThan(0)
    }
    expect(keysOf(fr, 'clusters')).toHaveLength(8)
    expect(keysOf(fr, 'common')).toContain('back')
  })

  it('fr, en and ar share the same lang.* keys', () => {
    expect(keysOf(en, 'lang')).toEqual(keysOf(fr, 'lang'))
    expect(keysOf(ar, 'lang')).toEqual(keysOf(fr, 'lang'))
    expect(keysOf(fr, 'lang')).toContain('menu_label')
  })

  it.each(['en', 'ar'])('%s has exactly the same keys as fr (all namespaces)', (name) => {
    const keys = (loc) => flatten(loc).map(([k]) => k).sort()
    expect(keys(locales[name])).toEqual(keys(fr))
  })

  it.each(['messages', 'dashboard', 'profile', 'profile_setup'])('%s.* is non-empty in every language', (ns) => {
    for (const loc of Object.values(locales)) {
      for (const [, v] of flatten(loc[ns])) expect(String(v).trim()).not.toBe('')
    }
  })

  it.each(Object.keys(locales))('%s has no emoji or pictograph in any value', (name) => {
    const offenders = flatten(locales[name])
      .filter(([, v]) => typeof v === 'string' && /\p{Extended_Pictographic}/u.test(v))
      .map(([k]) => k)
    expect(offenders).toEqual([])
  })

  it.each(Object.keys(locales))('%s has no home.greeting key', (name) => {
    expect(locales[name].home).not.toHaveProperty('greeting')
  })

  it.each(Object.keys(locales))('%s home.* values hold no hard-coded digits', (name) => {
    const offenders = flatten(locales[name].home)
      .filter(([, v]) => /\d/.test(v))
      .map(([k]) => k)
    expect(offenders).toEqual([])
  })

  it.each(Object.keys(locales))('%s home.other_count keeps the {{count}} placeholder', (name) => {
    expect(locales[name].home.other_count).toContain('{{count}}')
  })
})
