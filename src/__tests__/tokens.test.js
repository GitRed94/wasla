import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')

function token(name) {
  const m = css.match(new RegExp(`${name}:\\s*([^;]+);`))
  return m ? m[1].trim() : null
}

function luminance(hex) {
  const n = parseInt(hex.replace('#', ''), 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('design tokens', () => {
  it('primary has AA contrast on white and white on primary', () => {
    const primary = token('--color-primary')
    expect(primary).toMatch(/^#[0-9A-Fa-f]{6}$/)
    expect(contrast(primary, '#FFFFFF')).toBeGreaterThanOrEqual(4.5)
    expect(contrast('#FFFFFF', primary)).toBeGreaterThanOrEqual(4.5)
  })

  it('verified green has AA contrast on its background', () => {
    const ok = token('--color-ok')
    const okBg = token('--color-ok-bg')
    expect(contrast(ok, okBg)).toBeGreaterThanOrEqual(4.5)
  })

  it('text and muted have AA contrast on white', () => {
    expect(contrast(token('--color-text'), '#FFFFFF')).toBeGreaterThanOrEqual(4.5)
    expect(contrast(token('--color-muted'), '#FFFFFF')).toBeGreaterThanOrEqual(4.5)
  })

  it('muted and ok text keep AA contrast on white, header and surface-muted', () => {
    for (const name of ['--color-muted', '--color-ok']) {
      for (const bg of ['#FFFFFF', token('--color-header'), token('--color-surface-muted')]) {
        expect(contrast(token(name), bg), `${name} on ${bg}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('defines the remaining tokens', () => {
    for (const name of ['--color-header', '--color-accent', '--color-primary-dark', '--color-line', '--font-display']) {
      expect(token(name), name).toBeTruthy()
    }
    expect(token('--font-display')).toContain('Plus Jakarta Sans')
  })
})
