export function computeCompleteness(arg) {
  const { bio, categories, wilaya, avatar_url, photoCount } = arg || {}
  const checks = [
    ['bio', Boolean(bio && String(bio).trim())],
    ['categories', Array.isArray(categories) && categories.length >= 1],
    ['wilaya', Boolean(wilaya && String(wilaya).trim())],
    ['avatar', Boolean(avatar_url)],
    ['photos', (photoCount || 0) >= 1],
  ]
  const done = checks.filter(([, ok]) => ok).length
  return {
    percent: Math.round((done / checks.length) * 100),
    missing: checks.filter(([, ok]) => !ok).map(([key]) => key),
  }
}
