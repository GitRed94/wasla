import { render, screen } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import i18n from '../i18n'
import Logo from '../components/ui/Logo'

function Wrapper({ children }) {
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}

beforeEach(() => i18n.changeLanguage('fr'))

test('renders the W symbol (dot, path, ring) and the app name', () => {
  const { container } = render(<Logo />, { wrapper: Wrapper })
  const svg = container.querySelector('svg')
  expect(svg).toHaveAttribute('viewBox', '0 0 48 48')
  expect(svg).toHaveAttribute('aria-hidden', 'true')
  expect(svg.querySelectorAll('circle')).toHaveLength(2)
  expect(svg.querySelectorAll('path')).toHaveLength(1)
  expect(svg.querySelector('circle[cx="7"][cy="9"][r="4.4"]')).not.toBeNull()
  expect(svg.querySelector('circle[cx="41.5"][cy="12"][r="4.2"]')).not.toBeNull()
  expect(screen.getByText('Wasla')).toBeInTheDocument()
})

test('the svg wrapper is not mirrored in RTL', () => {
  const { container } = render(<Logo />, { wrapper: Wrapper })
  expect(container.querySelector('svg').parentElement).toHaveAttribute('dir', 'ltr')
})

test('showName={false} hides the name', () => {
  render(<Logo showName={false} />, { wrapper: Wrapper })
  expect(screen.queryByText('Wasla')).toBeNull()
})
