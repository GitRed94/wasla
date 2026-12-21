import { CATEGORIES } from '../../data/categories'
import { iconPaths } from '../../data/categoryIcons'

const SIZES = { mini: 48, tile: 96 }

export default function CategoryIcon({ categoryKey, size = 'mini', className = '', sizes, width, height, loading }) {
  const paths = iconPaths(categoryKey)
  const px = SIZES[size] ?? SIZES.mini

  if (paths) {
    const srcSet = size === 'tile'
      ? [`${paths.src192} 192w`, paths.src384 && `${paths.src384} 384w`].filter(Boolean).join(', ')
      : undefined
    return (
      <img
        src={paths.src192}
        srcSet={srcSet}
        sizes={size === 'tile' ? (sizes ?? `${px}px`) : undefined}
        alt=""
        width={width ?? px}
        height={height ?? px}
        decoding="async"
        loading={loading}
        className={className}
      />
    )
  }

  const Icon = CATEGORIES.find((c) => c.key === categoryKey)?.icon
  if (!Icon) return null
  return <Icon aria-hidden="true" width={px / 2} height={px / 2} className={className} />
}
