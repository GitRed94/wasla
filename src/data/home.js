import { CATEGORIES } from './categories'

// The one place to edit which categories get a big tile on the home.
export const MAIN_CATEGORY_KEYS = [
  'plombier', 'electricien', 'climaticien', 'peintre', 'serrurier', 'macon', 'informaticien',
]

export function getOtherCategories(categories = CATEGORIES) {
  return categories.filter((c) => !MAIN_CATEGORY_KEYS.includes(c.key))
}

export function normalizeText(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

// Returns the category key whose label starts with (else contains) the query,
// or null. Shortest label wins ties.
export function matchCategory(query, labelOf) {
  const q = normalizeText(query)
  if (!q) return null
  const entries = CATEGORIES.map((c) => ({ key: c.key, label: normalizeText(labelOf(c.key)) }))
  const shortest = (list) => list.sort((a, b) => a.label.length - b.label.length)[0]?.key ?? null
  const starts = entries.filter((e) => e.label.startsWith(q))
  if (starts.length) return shortest(starts)
  const contains = entries.filter((e) => e.label.includes(q))
  return contains.length ? shortest(contains) : null
}

export function buildSearchPath({ query, wilaya, labelOf }) {
  const params = new URLSearchParams()
  const category = matchCategory(query, labelOf)
  if (category) params.set('category', category)
  const w = typeof wilaya === 'string' ? wilaya.trim() : wilaya
  if (w) params.set('wilaya', w)
  const qs = params.toString()
  return qs ? `/search?${qs}` : '/search'
}
