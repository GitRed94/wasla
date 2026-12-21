import { MAIN_CATEGORY_KEYS } from './home'

// category key -> basename of the 3D icon files in public/icons3d/
export const ICON_3D = {
  plombier: 'plombier',
  electricien: 'electricien',
  climaticien: 'climaticien',
  peintre: 'peintre',
  serrurier: 'serrurier',
  macon: 'macon',
  carreleur: 'carreleur',
  menuisier: 'menuisier',
  vitrier: 'vitrier',
  informaticien: 'informatique',
  panneaux_solaires: 'solaire',
}

// Only the main tiles have a 384 px file.
const HAS_384 = MAIN_CATEGORY_KEYS

export function iconPaths(key) {
  const base = ICON_3D[key]
  if (!base) return null
  return {
    src192: `/icons3d/${base}-192.webp`,
    src384: HAS_384.includes(key) ? `/icons3d/${base}-384.webp` : null,
  }
}
