import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import Home from '../pages/Home'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('../supabaseClient', () => {
  const mockLimit = vi.fn(() => Promise.resolve({ data: [], error: null }))
  const mockOrder = vi.fn(() => ({ limit: mockLimit }))
  const mockEq = vi.fn(() => ({ order: mockOrder }))
  const mockSelect = vi.fn(() => ({ eq: mockEq }))
  return { supabase: { from: vi.fn(() => ({ select: mockSelect })) } }
})

function Wrapper({ children }) {
  return (
    <MemoryRouter>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  i18n.changeLanguage('fr')
  mockNavigate.mockClear()
})

const setup = () => render(<Home />, { wrapper: Wrapper })

test('shows the new heading and no emoji greeting', () => {
  setup()
  expect(screen.getByRole('heading', { level: 1, name: /De quoi avez-vous besoin/i })).toBeInTheDocument()
  expect(screen.queryByText(/Bonjour/)).not.toBeInTheDocument()
  expect(document.body.textContent).not.toMatch(/\p{Extended_Pictographic}/u)
})

test('renders 7 main tiles plus the Autres tile', () => {
  setup()
  expect(screen.getAllByTestId(/^category-card-(?!other)/)).toHaveLength(7)
  expect(screen.getByTestId('category-card-other')).toBeInTheDocument()
})

test('Autres tile is tinted with an aria-hidden arrow cue; trade tiles stay white', () => {
  setup()
  const other = screen.getByTestId('category-card-other')
  expect(other.className).toMatch(/bg-header/)
  expect(other.className).not.toMatch(/bg-surface/)
  expect(other.className).toMatch(/border-primary\/20/)
  expect(within(other).getByText('Autres').className).toMatch(/text-primary/)
  expect(within(other).getByText('12 autres métiers').className).toMatch(/text-primary/)
  const arrow = other.querySelector('svg[aria-hidden="true"]')
  expect(arrow).not.toBeNull()
  const plombier = screen.getByTestId('category-card-plombier')
  expect(plombier.className).toMatch(/bg-surface/)
  expect(plombier.className).not.toMatch(/bg-header/)
  fireEvent.click(other)
  expect(screen.getByRole('dialog')).toBeInTheDocument()
})

test('clicking a tile navigates to /search with the category', () => {
  setup()
  fireEvent.click(screen.getByTestId('category-card-plombier'))
  expect(mockNavigate).toHaveBeenCalledWith('/search?category=plombier')
})

test('Autres tile shows the computed count', () => {
  setup()
  expect(within(screen.getByTestId('category-card-other')).getByText('12 autres métiers')).toBeInTheDocument()
})

test('Autres opens the dialog with 19 rows under 8 cluster headings', () => {
  setup()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  fireEvent.click(screen.getByTestId('category-card-other'))
  const dialog = screen.getByRole('dialog')
  expect(dialog).toHaveAttribute('aria-modal', 'true')
  expect(within(dialog).getByText('Toutes les catégories (19)')).toBeInTheDocument()
  expect(within(dialog).getAllByTestId(/^category-option-/)).toHaveLength(19)
  expect(within(dialog).getAllByTestId(/^cluster-heading-/)).toHaveLength(8)
})

test('choosing a row navigates and closes the dialog', () => {
  setup()
  fireEvent.click(screen.getByTestId('category-card-other'))
  fireEvent.click(screen.getByTestId('category-option-vitrier'))
  expect(mockNavigate).toHaveBeenCalledWith('/search?category=vitrier')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('Escape closes the dialog and focus returns to the tile; scroll lock restored', () => {
  setup()
  const tile = screen.getByTestId('category-card-other')
  tile.focus()
  fireEvent.click(tile)
  expect(document.body.style.overflow).toBe('hidden')
  expect(screen.getByRole('dialog')).toContainElement(document.activeElement)
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(tile).toHaveFocus()
  expect(document.body.style.overflow).not.toBe('hidden')
})

test('backdrop click closes the dialog', () => {
  setup()
  fireEvent.click(screen.getByTestId('category-card-other'))
  fireEvent.click(screen.getByTestId('dialog-backdrop'))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('typing a trade and submitting goes to its category', () => {
  setup()
  fireEvent.change(screen.getByPlaceholderText('Rechercher un service...'), { target: { value: 'electricien' } })
  fireEvent.submit(screen.getByRole('form'))
  expect(mockNavigate).toHaveBeenCalledWith('/search?category=electricien')
})

test('unmatched text goes to plain /search', () => {
  setup()
  fireEvent.change(screen.getByPlaceholderText('Rechercher un service...'), { target: { value: 'zzz' } })
  fireEvent.submit(screen.getByRole('form'))
  expect(mockNavigate).toHaveBeenCalledWith('/search')
})

test('choosing a wilaya adds it to the path', () => {
  setup()
  fireEvent.change(screen.getByLabelText('Wilaya'), { target: { value: 'Alger' } })
  fireEvent.submit(screen.getByRole('form'))
  expect(mockNavigate).toHaveBeenCalledWith('/search?wilaya=Alger')
})

test('ambiance image is present with its caption', () => {
  setup()
  const blocks = screen.getAllByTestId('ambiance-image')
  expect(blocks.length).toBeGreaterThan(0)
  blocks.forEach((b) => expect(within(b).getByText('Réparation et entretien')).toBeInTheDocument())
})

test('whitespace-only query goes to plain /search', () => {
  setup()
  fireEvent.change(screen.getByPlaceholderText('Rechercher un service...'), { target: { value: '   ' } })
  fireEvent.submit(screen.getByRole('form'))
  expect(mockNavigate).toHaveBeenCalledWith('/search')
})

test('search form has an accessible name', () => {
  setup()
  expect(screen.getByRole('form', { name: /De quoi avez-vous besoin/i })).toBeInTheDocument()
})

function focusables(dialog) {
  return [...dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
}

test('Tab from the last focusable element wraps to the first', () => {
  setup()
  fireEvent.click(screen.getByTestId('category-card-other'))
  const list = focusables(screen.getByRole('dialog'))
  list[list.length - 1].focus()
  fireEvent.keyDown(document, { key: 'Tab' })
  expect(list[0]).toHaveFocus()
})

test('Shift+Tab from the first focusable element wraps to the last', () => {
  setup()
  fireEvent.click(screen.getByTestId('category-card-other'))
  const list = focusables(screen.getByRole('dialog'))
  list[0].focus()
  fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
  expect(list[list.length - 1]).toHaveFocus()
})
