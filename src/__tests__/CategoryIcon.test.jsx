import { render } from '@testing-library/react'
import CategoryIcon from '../components/ui/CategoryIcon'

test('mini uses the 192 file as a decorative img', () => {
  const { container } = render(<CategoryIcon categoryKey="plombier" size="mini" />)
  const img = container.querySelector('img')
  expect(img).toHaveAttribute('src', '/icons3d/plombier-192.webp')
  expect(img).toHaveAttribute('alt', '')
  expect(img).toHaveAttribute('decoding', 'async')
  expect(img).toHaveAttribute('width')
  expect(img).toHaveAttribute('height')
})

test('tile uses srcSet 192w/384w when a 384 exists', () => {
  const { container } = render(<CategoryIcon categoryKey="plombier" size="tile" />)
  expect(container.querySelector('img').getAttribute('srcset'))
    .toBe('/icons3d/plombier-192.webp 192w, /icons3d/plombier-384.webp 384w')
})

test('tile uses only 192 when no 384 exists', () => {
  const { container } = render(<CategoryIcon categoryKey="vitrier" size="tile" />)
  expect(container.querySelector('img').getAttribute('srcset')).toBe('/icons3d/vitrier-192.webp 192w')
})

test('falls back to the lucide svg without a 3D icon', () => {
  const { container } = render(<CategoryIcon categoryKey="cameras" />)
  expect(container.querySelector('img')).toBeNull()
  expect(container.querySelector('svg')).not.toBeNull()
})

test('tile accepts custom sizes and width/height', () => {
  const { container } = render(<CategoryIcon categoryKey="plombier" size="tile" sizes="(min-width: 768px) 128px, 108px" width={108} height={108} />)
  const img = container.querySelector('img')
  expect(img).toHaveAttribute('sizes', '(min-width: 768px) 128px, 108px')
  expect(img).toHaveAttribute('width', '108')
})
