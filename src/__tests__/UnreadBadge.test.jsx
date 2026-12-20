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

test('shows the number for 1 and 9', () => {
  const { rerender } = render(<UnreadBadge count={1} />, { wrapper: Wrapper })
  expect(screen.getByRole('status')).toHaveTextContent(/^1$/)
  rerender(<UnreadBadge count={9} />)
  expect(screen.getByRole('status')).toHaveTextContent(/^9$/)
})

test('shows 9+ above 9', () => {
  render(<UnreadBadge count={12} />, { wrapper: Wrapper })
  expect(screen.getByRole('status')).toHaveTextContent('9+')
})

test('has an aria-label containing the real count', () => {
  render(<UnreadBadge count={12} />, { wrapper: Wrapper })
  expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Messages non lus : 12')
})
