import { render, screen } from '@testing-library/react'
import Badge from '../components/ui/Badge'

test('green tone uses the ok tokens, not the terracotta secondary', () => {
  render(<Badge tone="green">Vérifié</Badge>)
  const el = screen.getByText('Vérifié')
  expect(el).toHaveClass('text-ok', 'bg-ok-bg')
  expect(el.className).not.toContain('secondary')
})
