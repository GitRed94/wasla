import { render, screen, fireEvent } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import ConversationRow from '../components/messages/ConversationRow'

const base = { id: 'c1', otherName: 'Karim Benali', categoryKey: null, avatarUrl: null, preview: 'Salut', lastAt: '2026-12-21T09:05:00Z', unread: 0, role: 'client' }

function setup(row, onOpen = vi.fn()) {
  render(<I18nextProvider i18n={i18n}><ConversationRow row={{ ...base, ...row }} lang="fr" onOpen={onOpen} /></I18nextProvider>)
  return onOpen
}

beforeEach(() => { i18n.changeLanguage('fr') })

test('read row: normal name, no pill', () => {
  setup({})
  expect(screen.getByText('Karim Benali')).not.toHaveClass('font-semibold')
  expect(screen.queryByText(/non lus/)).toBeNull()
})

test('unread row: bold name and pill', () => {
  setup({ unread: 3 })
  expect(screen.getByText('Karim Benali')).toHaveClass('font-semibold')
  expect(screen.getByText('3')).toBeInTheDocument()
})

test('no-name fallbacks per role', () => {
  const { unmount } = render(<I18nextProvider i18n={i18n}><ConversationRow row={{ ...base, otherName: null, role: 'prestataire' }} lang="fr" onOpen={() => {}} /></I18nextProvider>)
  expect(screen.getByText('Client')).toBeInTheDocument()
  unmount()
  setup({ otherName: null, role: 'client' })
  expect(screen.getByText(i18n.t('messages.unknown_provider'))).toBeInTheDocument()
  expect(screen.queryByText('null')).toBeNull()
})

test('long name truncates; row is a button with min height; initial fallback has no emoji', () => {
  setup({ otherName: 'Mohammed Abdelkader Ibn Khaldoun El Fassi' })
  expect(screen.getByText(/Mohammed Abdelkader/)).toHaveClass('truncate')
  const btn = screen.getByRole('button')
  expect(btn.className).toMatch(/min-h-14/)
  expect(screen.getByText('M')).toBeInTheDocument()
})

test('click calls onOpen with the row id', () => {
  const onOpen = setup({})
  fireEvent.click(screen.getByRole('button'))
  expect(onOpen).toHaveBeenCalledWith('c1')
})

test('button has a visible keyboard focus ring', () => {
  setup({})
  const btn = screen.getByRole('button')
  expect(btn).toHaveClass('focus-visible:ring-2')
  expect(btn).toHaveClass('focus-visible:ring-primary')
})
