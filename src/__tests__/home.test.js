import fr from '../locales/fr.json'
import ar from '../locales/ar.json'
import { CATEGORIES } from '../data/categories'
import {
  MAIN_CATEGORY_KEYS, getOtherCategories, normalizeText, matchCategory, buildSearchPath,
} from '../data/home'

const frLabel = (key) => fr.categories[key]
const arLabel = (key) => ar.categories[key]

test('MAIN_CATEGORY_KEYS is the agreed list', () => {
  expect(MAIN_CATEGORY_KEYS).toEqual(['plombier', 'electricien', 'climaticien', 'peintre', 'serrurier', 'macon', 'informaticien'])
})

test('getOtherCategories excludes the main ones', () => {
  const others = getOtherCategories()
  expect(others.length).toBe(CATEGORIES.length - 7)
  expect(others.some((c) => MAIN_CATEGORY_KEYS.includes(c.key))).toBe(false)
})

test('normalizeText lowercases, strips accents and trims', () => {
  expect(normalizeText('  ÉLECTRicien ')).toBe('electricien')
})

test('matchCategory finds by prefix, accent- and case-insensitive', () => {
  expect(matchCategory('electricien', frLabel)).toBe('electricien')
  expect(matchCategory('ÉLECTR', frLabel)).toBe('electricien')
})

test('matchCategory falls back to contains', () => {
  expect(matchCategory('solaires', frLabel)).toBe('panneaux_solaires')
})

test('matchCategory: shortest label wins ties', () => {
  expect(matchCategory('menuisier', frLabel)).toBe('menuisier')
})

test('matchCategory returns null for empty or unknown', () => {
  expect(matchCategory('', frLabel)).toBeNull()
  expect(matchCategory('   ', frLabel)).toBeNull()
  expect(matchCategory('zzz', frLabel)).toBeNull()
  expect(matchCategory(undefined, frLabel)).toBeNull()
})

test('matchCategory works with Arabic labels', () => {
  expect(matchCategory('كهرب', arLabel)).toBe('electricien')
  expect(matchCategory('سبّاك', arLabel)).toBe('plombier')
})

test('buildSearchPath', () => {
  expect(buildSearchPath({ query: 'plombier', wilaya: 'Alger', labelOf: frLabel })).toBe('/search?category=plombier&wilaya=Alger')
  expect(buildSearchPath({ query: '', wilaya: '', labelOf: frLabel })).toBe('/search')
  expect(buildSearchPath({ query: 'zzz', wilaya: 'Oran', labelOf: frLabel })).toBe('/search?wilaya=Oran')
  expect(buildSearchPath({ query: 'zzz', labelOf: frLabel })).toBe('/search')
})

test('buildSearchPath ignores a whitespace-only wilaya', () => {
  expect(buildSearchPath({ query: '', wilaya: '   ', labelOf: frLabel })).toBe('/search')
})

test.each(["M'Sila", 'Aïn Defla'])('buildSearchPath round-trips wilaya %s', (wilaya) => {
  const path = buildSearchPath({ query: '', wilaya, labelOf: frLabel })
  expect(new URLSearchParams(path.split('?')[1]).get('wilaya')).toBe(wilaya)
})

test.each(['(', '+', '[', '\\', '*'])('matchCategory with regex-special query %s returns null without throwing', (q) => {
  expect(() => matchCategory(q, frLabel)).not.toThrow()
  expect(matchCategory(q, frLabel)).toBeNull()
})
