import { render, screen } from '@testing-library/react'
import TradeImage from '../components/home/TradeImage'

test.each(['plombier', 'peintre', 'electricien'])('%s shows its scene and no img', (key) => {
  const { container } = render(<TradeImage categoryKey={key} />)
  const scene = screen.getByTestId(`scene-${key}`)
  expect(scene).toHaveAttribute('aria-hidden', 'true')
  expect(scene).toHaveAttribute('focusable', 'false')
  expect(container.querySelector('img')).toBeNull()
})

test('other trades keep the 3D icon', () => {
  const { container } = render(<TradeImage categoryKey="carreleur" />)
  expect(screen.queryByTestId('scene-carreleur')).toBeNull()
  expect(container.querySelector('svg[data-testid^="scene-"]')).toBeNull()
  expect(container.querySelector('img')).not.toBeNull()
})

test('a real photo wins over the scene', () => {
  const { container } = render(<TradeImage categoryKey="plombier" photos={{ plombier: '/p.jpg' }} />)
  expect(screen.queryByTestId('scene-plombier')).toBeNull()
  expect(container.querySelector('img')).toHaveAttribute('src', '/p.jpg')
})
