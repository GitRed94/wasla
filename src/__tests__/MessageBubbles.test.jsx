import { render, screen } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import i18n from '../i18n'
import MessageBubbles from '../components/messages/MessageBubbles'
import { formatTime } from '../data/format'

function renderIt(messages) {
  return render(
    <I18nextProvider i18n={i18n}>
      <MessageBubbles messages={messages} userId="u-1" lang="fr" />
    </I18nextProvider>
  )
}

beforeEach(() => { i18n.changeLanguage('fr') })

test('one separator per day, today shows the today label', () => {
  const now = new Date()
  const old = new Date(now.getTime() - 5 * 86400000)
  const t1 = new Date(now.getTime() - 1000).toISOString()
  renderIt([
    { id: 'a', content: 'one', sender_id: 'u-1', created_at: old.toISOString() },
    { id: 'b', content: 'two', sender_id: 'p-1', created_at: new Date(old.getTime() + 1000).toISOString() },
    { id: 'c', content: 'three', sender_id: 'u-1', created_at: t1 },
  ])
  expect(screen.getAllByTestId('day-separator')).toHaveLength(2)
  expect(screen.getByText("Aujourd'hui")).toBeInTheDocument()
})

test('each bubble shows its time', () => {
  const iso = '2026-06-24T10:00:00Z'
  renderIt([{ id: 'a', content: 'one', sender_id: 'u-1', created_at: iso }])
  expect(screen.getByText(formatTime(iso, 'fr'))).toBeInTheDocument()
})

test('own messages align to the end, others to the start', () => {
  renderIt([
    { id: 'a', content: 'mine', sender_id: 'u-1', created_at: '2026-06-24T10:00:00Z' },
    { id: 'b', content: 'theirs', sender_id: 'p-1', created_at: '2026-06-24T10:01:00Z' },
  ])
  expect(screen.getByText('mine').closest('[data-bubble]').className).toContain('ms-auto')
  expect(screen.getByText('theirs').closest('[data-bubble]').className).not.toContain('ms-auto')
})
