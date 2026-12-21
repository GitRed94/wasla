function fmt(lang, opts) {
  const tag = typeof lang === 'string' ? lang.replace(/_/g, '-') : undefined
  try {
    return new Intl.DateTimeFormat(tag || undefined, opts)
  } catch {
    return new Intl.DateTimeFormat(undefined, opts)
  }
}

function toDate(iso) {
  if (!iso) return null
  const d = new Date(iso)
  return isNaN(d) ? null : d
}

export function formatShortDate(iso, lang) {
  const d = toDate(iso)
  if (!d) return ''
  return fmt(lang, { day: 'numeric', month: 'short' }).format(d)
}

export function formatTime(iso, lang) {
  const d = toDate(iso)
  if (!d) return ''
  return fmt(lang, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d)
}

export function dayKey(iso) {
  const d = toDate(iso)
  if (!d) return ''
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function formatRelative(iso, lang, now = new Date()) {
  const d = toDate(iso)
  if (!d) return ''
  if (dayKey(iso) === dayKey(now.toISOString())) return formatTime(iso, lang)
  const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const days = Math.round((startOf(now) - startOf(d)) / 86400000)
  if (days >= 0 && days <= 6) {
    return fmt(lang, { weekday: 'short' }).format(d)
  }
  return formatShortDate(iso, lang)
}
