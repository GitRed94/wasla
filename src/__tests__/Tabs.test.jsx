import { render, screen, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'
import Tabs from '../components/ui/Tabs'

const items = [
  { key: 'profile', label: 'Configurer mon profil' },
  { key: 'account', label: 'Mon Compte' },
  { key: 'portfolio', label: 'Photos de réalisations' },
]

test('renders all tab labels', () => {
  render(<Tabs items={items} active="profile" onChange={vi.fn()} />)
  expect(screen.getByRole('tab', { name: 'Configurer mon profil' })).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: 'Mon Compte' })).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: 'Photos de réalisations' })).toBeInTheDocument()
})

test('marks the active tab and calls onChange on click', () => {
  const onChange = vi.fn()
  render(<Tabs items={items} active="profile" onChange={onChange} />)
  expect(screen.getByRole('tab', { name: 'Configurer mon profil' })).toHaveAttribute('aria-selected', 'true')
  fireEvent.click(screen.getByRole('tab', { name: 'Mon Compte' }))
  expect(onChange).toHaveBeenCalledWith('account')
})

test('pill classes: active is filled primary, inactive is muted', () => {
  render(<Tabs items={items} active="profile" onChange={vi.fn()} />)
  const active = screen.getByRole('tab', { name: 'Configurer mon profil' })
  expect(active).toHaveClass('rounded-full', 'min-h-11', 'bg-primary', 'text-white')
  const other = screen.getByRole('tab', { name: 'Mon Compte' })
  expect(other).toHaveClass('bg-surface-muted', 'text-muted')
  expect(other).toHaveAttribute('aria-selected', 'false')
})

test('scrolls the active tab into view when available', () => {
  const spy = vi.fn()
  Element.prototype.scrollIntoView = spy
  const { rerender } = render(<Tabs items={items} active="profile" onChange={vi.fn()} />)
  rerender(<Tabs items={items} active="account" onChange={vi.fn()} />)
  expect(spy).toHaveBeenCalledWith({ inline: 'center', block: 'nearest' })
  delete Element.prototype.scrollIntoView
})
