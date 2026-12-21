import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const file = resolve(process.cwd(), 'supabase/migrations/018_conversation_client_names.sql')

describe('migration 018 (client first names, file only)', () => {
  it('exists', () => {
    expect(existsSync(file)).toBe(true)
  })

  it('is a narrow security definer function with locked-down grants', () => {
    const sql = readFileSync(file, 'utf8').toLowerCase()
    for (const needle of [
      'security definer',
      'set search_path',
      'auth.uid()',
      'first_name',
      'revoke all',
      'grant execute',
    ]) {
      expect(sql).toContain(needle)
    }
  })

  it('never exposes private data nor changes schema destructively', () => {
    const sql = readFileSync(file, 'utf8').toLowerCase()
    for (const needle of ['last_name', 'phone', 'email', 'drop ', 'alter table']) {
      expect(sql).not.toContain(needle)
    }
  })
})
