export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Algerian mobile numbers only for now (05, 06, 07). Widen here when other countries open.
export const ALGERIA_MOBILE_REGEX = /^\+213[5-7][0-9]{8}$/

const DEFAULT_COUNTRY_CODE = '213'

// Turns what a user types into E.164 (+<country><number>). Algeria is the default
// country: "00213…", "0612345678", "612345678" and "213612345678" all become +213612345678.
// Anything that cannot be recognised is returned cleaned but unchanged, so validation rejects it.
export function normalizePhone(raw) {
  const cleaned = String(raw ?? '').replace(/[\s.\-()]/g, '')
  if (cleaned.startsWith('+')) return cleaned
  if (cleaned.startsWith('00')) return `+${cleaned.slice(2)}`
  if (/^\d+$/.test(cleaned)) {
    if (cleaned.startsWith('0')) return `+${DEFAULT_COUNTRY_CODE}${cleaned.slice(1)}`
    if (cleaned.startsWith(DEFAULT_COUNTRY_CODE) && cleaned.length === 12) return `+${cleaned}`
    if (cleaned.length === 9) return `+${DEFAULT_COUNTRY_CODE}${cleaned}`
  }
  return cleaned
}
