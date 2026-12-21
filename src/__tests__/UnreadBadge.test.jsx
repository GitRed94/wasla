import { render, screen } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import i18n from '../i18n'
import UnreadBadge from '../components/ui/UnreadBadge'

function Wrapper({ children }) {
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}

beforeEach(() => {
  i18n.changeLanguage('fr')
})

test('renders nothing when count is 0', () => {
  const { container } = render(<UnreadBadge count={0} />, { wrapper: Wrapper })
  expect(container).toBeEmptyDOMElement()
})

test('shows the number for 1 and 9 (aria-hidden)', () => {
  const { rerender } = render(<UnreadBadge count={1} />, { wrapper: Wrapper })
  expect(screen.getByText('1')).toHaveAttribute('aria-hidden', 'true')
  rerender(<UnreadBadge count={9} />)
  expect(screen.getByText('9')).toHaveAttribute('aria-hidden', 'true')
})

test('shows 9+ above 9', () => {
  render(<UnreadBadge count={12} />, { wrapper: Wrapper })
  expect(screen.getByText('9+')).toHaveAttribute('aria-hidden', 'true')
})

test('has a visually hidden label with the real count and no live region', () => {
  render(<UnreadBadge count={12} />, { wrapper: Wrapper })
  const label = screen.getByText('Messages non lus : 12')
  expect(label).toHaveClass('sr-only')
  expect(label).not.toHaveAttribute('aria-hidden')
  expect(screen.queryByRole('status')).toBeNull()
})

test('applies a custom className', () => {
  const { container } = render(<UnreadBadge count={2} className="ms-2" />, { wrapper: Wrapper })
  expect(container.firstChild).toHaveClass('ms-2')
  expect(container.firstChild).not.toHaveClass('absolute')
})

test('uses the accent-dark token, not a palette red', () => {
  const { container } = render(<UnreadBadge count={2} />, { wrapper: Wrapper })
  expect(container.firstChild).toHaveClass('bg-accent-dark')
})
