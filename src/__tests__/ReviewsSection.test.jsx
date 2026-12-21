import { render, screen, waitFor } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'

let result
vi.mock('../supabaseClient', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: () => ({ eq: () => ({ order: () => ({ limit: () => Promise.resolve(result) }) }) }),
    })),
  },
}))
import ReviewsSection from '../components/profile/ReviewsSection'

const r = () => render(<I18nextProvider i18n={i18n}><ReviewsSection prestataireId="p1" /></I18nextProvider>)
beforeEach(() => i18n.changeLanguage('fr'))

test('empty state when no reviews', async () => {
  result = { data: [], error: null }
  r()
  expect(await screen.findByText(i18n.t('profile.no_reviews'))).toBeInTheDocument()
})

test('empty state on error', async () => {
  result = { data: null, error: { message: 'x' } }
  r()
  expect(await screen.findByText(i18n.t('profile.no_reviews'))).toBeInTheDocument()
})

test('average, count, stars, null comment, generic author', async () => {
  result = { data: [
    { id: 'a', rating: 5, comment: 'Super travail', created_at: '2026-12-01T10:00:00Z' },
    { id: 'b', rating: 3, comment: null, created_at: '2026-11-01T10:00:00Z' },
  ], error: null }
  r()
  await waitFor(() => expect(screen.getByText(/4[.,]0/)).toBeInTheDocument())
  expect(screen.getByText(/2 avis/)).toBeInTheDocument()
  const items = screen.getAllByTestId('review-item')
  expect(items).toHaveLength(2)
  expect(items[0].querySelectorAll('[data-filled="true"]')).toHaveLength(5)
  expect(items[1].querySelectorAll('[data-filled="true"]')).toHaveLength(3)
  expect(screen.getByText('Super travail')).toBeInTheDocument()
  expect(items[1].querySelectorAll('p')).toHaveLength(0)
  expect(screen.getAllByText('Client')).toHaveLength(2)
})

test('dates are localized in Arabic', async () => {
  i18n.changeLanguage('ar')
  result = { data: [{ id: 'a', rating: 4, comment: 'x', created_at: '2026-12-01T10:00:00Z' }], error: null }
  r()
  const item = await screen.findByTestId('review-item')
  expect(item.querySelector('time').textContent).not.toMatch(/[A-Za-z]/)
})

test('null or out-of-range ratings do not skew the average', async () => {
  result = { data: [
    { id: 'a', rating: 4, comment: 'x', created_at: '2026-12-01T10:00:00Z' },
    { id: 'b', rating: null, comment: 'y', created_at: '2026-11-01T10:00:00Z' },
    { id: 'c', rating: 9, comment: 'z', created_at: '2026-10-01T10:00:00Z' },
  ], error: null }
  r()
  await waitFor(() => expect(screen.getByText(/4[.,]0 .* 1 avis/)).toBeInTheDocument())
})
