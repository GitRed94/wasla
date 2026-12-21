import fs from 'node:fs'
import path from 'node:path'
import { CATEGORIES } from '../data/categories'
import { MAIN_CATEGORY_KEYS } from '../data/home'
import { ICON_3D, iconPaths } from '../data/categoryIcons'

const publicDir = path.resolve(process.cwd(), 'public')
const fileOf = (url) => path.join(publicDir, url)

test('every ICON_3D key is a real category', () => {
  const keys = CATEGORIES.map((c) => c.key)
  Object.keys(ICON_3D).forEach((k) => expect(keys).toContain(k))
  expect(Object.keys(ICON_3D)).toHaveLength(11)
})

test('special basenames', () => {
  expect(ICON_3D.informaticien).toBe('informatique')
  expect(ICON_3D.panneaux_solaires).toBe('solaire')
})

test('iconPaths returns null without a 3D icon', () => {
  expect(iconPaths('cameras')).toBeNull()
  expect(iconPaths('nope')).toBeNull()
})

test('main icons have 192 and 384, others only 192', () => {
  MAIN_CATEGORY_KEYS.forEach((k) => {
    const p = iconPaths(k)
    expect(p.src192).toMatch(/-192\.webp$/)
    expect(p.src384).toMatch(/-384\.webp$/)
  })
  ;['carreleur', 'menuisier', 'vitrier', 'panneaux_solaires'].forEach((k) => {
    const p = iconPaths(k)
    expect(p.src192).toMatch(/-192\.webp$/)
    expect(p.src384).toBeNull()
  })
  expect(iconPaths('informaticien').src192).toBe('/icons3d/informatique-192.webp')
})

test('every referenced file exists under public/icons3d', () => {
  Object.keys(ICON_3D).forEach((k) => {
    const p = iconPaths(k)
    expect(fs.existsSync(fileOf(p.src192))).toBe(true)
    if (p.src384) expect(fs.existsSync(fileOf(p.src384))).toBe(true)
  })
})
