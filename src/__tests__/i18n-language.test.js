// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

async function freshInit() {
  vi.resetModules()
  // i18next is an externalised singleton: drop listeners left by earlier module instances
  const { default: shared } = await import('i18next')
  shared.off('languageChanged')
  const i18n = (await import('../i18n')).default
  await new Promise((r) => setTimeout(r, 0))
  return i18n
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
    vi.stubGlobal('navigator', { language: 'fr-FR' })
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

describe('browser language detection', () => {
  let store
  beforeEach(() => {
    store = memoryStorage()
    vi.stubGlobal('localStorage', store)
  })
  afterEach(() => vi.unstubAllGlobals())

  const withNav = (language) => vi.stubGlobal('navigator', { language })

  it('stored ar wins over navigator fr-FR', async () => {
    store.setItem('wasla-lang', 'ar'); withNav('fr-FR')
    expect((await freshInit()).language).toBe('ar')
  })
  it('navigator ar-DZ -> ar when nothing stored', async () => {
    withNav('ar-DZ')
    expect((await freshInit()).language).toBe('ar')
    expect(document.documentElement.getAttribute('dir')).toBe('rtl')
  })
  it('navigator en-US -> en', async () => {
    withNav('en-US')
    expect((await freshInit()).language).toBe('en')
  })
  it('navigator de -> fr', async () => {
    withNav('de')
    expect((await freshInit()).language).toBe('fr')
  })
  it('invalid stored value + navigator ar -> ar', async () => {
    store.setItem('wasla-lang', 'xx'); withNav('ar')
    expect((await freshInit()).language).toBe('ar')
  })
  it('init does not write to localStorage', async () => {
    withNav('ar-DZ')
    await freshInit()
    expect(store.getItem('wasla-lang')).toBeNull()
  })
  it('changeLanguage writes the choice', async () => {
    withNav('fr')
    const i18n = await freshInit()
    await i18n.changeLanguage('ar')
    expect(store.getItem('wasla-lang')).toBe('ar')
  })
})
