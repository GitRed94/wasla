// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest'

async function freshInit() {
  vi.resetModules()
  return (await import('../i18n')).default
}

function memoryStorage() {
  const m = new Map()
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    clear: () => m.clear(),
  }
}

describe('language startup and persistence', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage())
    document.documentElement.removeAttribute('lang')
    document.documentElement.removeAttribute('dir')
  })

  it('defaults to fr / ltr', async () => {
    const i18n = await freshInit()
    expect(i18n.language).toBe('fr')
    expect(document.documentElement.getAttribute('lang')).toBe('fr')
    expect(document.documentElement.getAttribute('dir')).toBe('ltr')
  })

  it('applies ar / rtl at startup from storage', async () => {
    localStorage.setItem('wasla-lang', 'ar')
    const i18n = await freshInit()
    expect(i18n.language).toBe('ar')
    expect(document.documentElement.getAttribute('lang')).toBe('ar')
    expect(document.documentElement.getAttribute('dir')).toBe('rtl')
  })

  it('persists a chosen language and a fresh init reads it', async () => {
    const i18n = await freshInit()
    await i18n.changeLanguage('ar')
    expect(localStorage.getItem('wasla-lang')).toBe('ar')
    expect(document.documentElement.getAttribute('dir')).toBe('rtl')
    const again = await freshInit()
    expect(again.language).toBe('ar')
  })

  it('falls back to fr on an invalid stored value', async () => {
    localStorage.setItem('wasla-lang', 'de')
    const i18n = await freshInit()
    expect(i18n.language).toBe('fr')
    expect(document.documentElement.getAttribute('lang')).toBe('fr')
  })
})
