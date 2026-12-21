import { render, screen, fireEvent, act } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import i18n from '../i18n'
import LanguageSwitcher from '../components/ui/LanguageSwitcher'

function Wrapper({ children }) {
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}

function setup() {
  render(
    <div>
      <LanguageSwitcher />
      <p>outside</p>
    </div>,
    { wrapper: Wrapper },
  )
  return screen.getByRole('button', { name: 'Langue' })
}

beforeEach(async () => {
  await act(async () => {
    await i18n.changeLanguage('fr')
  })
  document.documentElement.setAttribute('dir', 'ltr')
})

test('menu is closed by default and the button shows the current code', () => {
  const button = setup()
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  expect(button).toHaveAttribute('aria-haspopup', 'menu')
  expect(button).toHaveAttribute('aria-expanded', 'false')
  expect(button).toHaveTextContent('FR')
})

test('clicking the button shows three language rows', () => {
  const button = setup()
  fireEvent.click(button)
  expect(button).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('menu')).toBeInTheDocument()
  expect(screen.getAllByRole('menuitemradio')).toHaveLength(3)
  expect(screen.getByRole('menuitemradio', { name: 'Français' })).toBeInTheDocument()
  expect(screen.getByRole('menuitemradio', { name: 'العربية' })).toBeInTheDocument()
  expect(screen.getByRole('menuitemradio', { name: 'English' })).toBeInTheDocument()
})

test('current language row is aria-checked', () => {
  const button = setup()
  fireEvent.click(button)
  expect(screen.getByRole('menuitemradio', { name: 'Français' })).toHaveAttribute('aria-checked', 'true')
  expect(screen.getByRole('menuitemradio', { name: 'English' })).toHaveAttribute('aria-checked', 'false')
})

test('choosing Arabic sets dir=rtl and closes the menu', async () => {
  const button = setup()
  fireEvent.click(button)
  await act(async () => {
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'العربية' }))
  })
  expect(i18n.language).toBe('ar')
  expect(document.documentElement.getAttribute('dir')).toBe('rtl')
  expect(document.documentElement.getAttribute('lang')).toBe('ar')
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()
})

test('choosing French after Arabic sets dir=ltr', async () => {
  const button = setup()
  fireEvent.click(button)
  await act(async () => {
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'العربية' }))
  })
  fireEvent.click(screen.getByRole('button', { name: 'اللغة' }))
  await act(async () => {
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Français' }))
  })
  expect(i18n.language).toBe('fr')
  expect(document.documentElement.getAttribute('dir')).toBe('ltr')
})

test('Escape closes the menu and returns focus to the button', () => {
  const button = setup()
  fireEvent.click(button)
  fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' })
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  expect(button).toHaveFocus()
})

test('clicking outside closes the menu', () => {
  const button = setup()
  fireEvent.click(button)
  fireEvent.mouseDown(screen.getByText('outside'))
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()
})
