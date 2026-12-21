import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { vi } from 'vitest'
import i18n from '../i18n'
import PopularProviders from '../components/home/PopularProviders'
import { supabase } from '../supabaseClient'

let result
const mockLimit = vi.fn(() => Promise.resolve(result))
const mockOrder = vi.fn(() => ({ limit: mockLimit }))
const mockEq = vi.fn(() => ({ order: mockOrder }))
const mockSelect = vi.fn(() => ({ eq: mockEq }))

vi.mock('../supabaseClient', () => ({
  supabase: { from: vi.fn() },
}))

const row = (o) => ({ id: 'p1', display_name: 'Test Placeholder', badge: 'unverified', wilaya: 'Alger', categories: ['plombier'], views: 5, ...o })

function setup() {
  return render(
    <MemoryRouter>
      <I18nextProvider i18n={i18n}>
        <PopularProviders />
      </I18nextProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  i18n.changeLanguage('fr')
  vi.clearAllMocks()
  supabase.from.mockReturnValue({ select: mockSelect })
  result = { data: [], error: null }
})

test('renders cards in returned order linking to the profile, without display_name', async () => {
  result = { data: [row({ id: 'a1', categories: ['plombier'] }), row({ id: 'b2', categories: ['electricien'], wilaya: 'Oran' })], error: null }
  setup()
  await waitFor(() => expect(screen.getByText('Plombier')).toBeInTheDocument())
  const links = screen.getAllByRole('link').filter((l) => l.getAttribute('href')?.startsWith('/prestataire/'))
  expect(links.map((l) => l.getAttribute('href'))).toEqual(['/prestataire/a1', '/prestataire/b2'])
  expect(screen.getByText('Électricien')).toBeInTheDocument()
  expect(screen.getByText('Oran')).toBeInTheDocument()
  expect(screen.queryByText('Test Placeholder')).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: /voir tout/i })).toHaveAttribute('href', '/search')
})

test('queries by views desc with limit 6 on visible profiles', async () => {
  result = { data: [row({})], error: null }
  setup()
  await waitFor(() => expect(mockLimit).toHaveBeenCalledWith(6))
  expect(supabase.from).toHaveBeenCalledWith('prestataire_profiles')
  expect(mockSelect).toHaveBeenCalledWith('id, badge, wilaya, categories, views')
  expect(mockEq).toHaveBeenCalledWith('is_visible', true)
  expect(mockOrder).toHaveBeenCalledWith('views', { ascending: false })
})

test('zero rows renders nothing', async () => {
  const { container } = setup()
  await waitFor(() => expect(mockLimit).toHaveBeenCalled())
  await waitFor(() => expect(container).toBeEmptyDOMElement())
})

test('error renders nothing and does not throw', async () => {
  result = { data: null, error: { message: 'boom' } }
  const { container } = setup()
  await waitFor(() => expect(mockLimit).toHaveBeenCalled())
  await waitFor(() => expect(container).toBeEmptyDOMElement())
})

test('unverified shows no Vérifié pill', async () => {
  result = { data: [row({ badge: 'unverified' })], error: null }
  setup()
  await waitFor(() => expect(screen.getByText('Plombier')).toBeInTheDocument())
  expect(screen.queryByText('Vérifié')).not.toBeInTheDocument()
})

test.each(['verified', 'trusted'])('%s shows the Vérifié pill', async (badge) => {
  result = { data: [row({ badge })], error: null }
  setup()
  expect(await screen.findByText('Vérifié')).toBeInTheDocument()
})

test('empty categories renders a generic card', async () => {
  result = { data: [row({ id: 'g1', categories: [] })], error: null }
  setup()
  expect(await screen.findByText('Prestataire')).toBeInTheDocument()
})

test('categories null renders the generic title without crashing', async () => {
  result = { data: [row({ categories: null })], error: null }
  setup()
  expect(await screen.findByText('Prestataire')).toBeInTheDocument()
})

test.each(['pending', null])('badge %s shows no Vérifié pill', async (badge) => {
  result = { data: [row({ badge })], error: null }
  setup()
  await screen.findByText('Plombier')
  expect(screen.queryByText('Vérifié')).not.toBeInTheDocument()
})

test('loading state shows 3 skeletons', () => {
  mockLimit.mockReturnValueOnce(new Promise(() => {}))
  const { container } = setup()
  expect(container.querySelectorAll('.animate-pulse')).toHaveLength(3)
})

test('cards 4-6 are hidden below lg, cards 1-3 are not', async () => {
  result = { data: Array.from({ length: 6 }, (_, i) => row({ id: `c${i}` })), error: null }
  setup()
  await screen.findAllByText('Plombier')
  const cards = screen.getAllByRole('link').filter((l) => l.getAttribute('href')?.startsWith('/prestataire/'))
  expect(cards).toHaveLength(6)
  cards.forEach((c, i) => {
    if (i < 3) expect(c.classList.contains('hidden')).toBe(false)
    else expect(c.classList.contains('hidden') && c.classList.contains('lg:block')).toBe(true)
  })
})

test('unknown category key shows the generic title, not the raw key', async () => {
  result = { data: [row({ categories: ['zzz_unknown'] })], error: null }
  setup()
  expect(await screen.findByText('Prestataire')).toBeInTheDocument()
  expect(screen.queryByText(/zzz_unknown/)).not.toBeInTheDocument()
})

test('grid uses 3 columns from sm so three cards fill one row', async () => {
  result = { data: [row({})], error: null }
  const { container } = setup()
  await screen.findByText('Plombier')
  const grid = container.querySelector('.grid')
  expect(grid.className).toContain('sm:grid-cols-3')
  expect(grid.className).not.toContain('sm:grid-cols-2')
})

test('unmount before the promise resolves does not throw or warn', async () => {
  let resolve
  mockLimit.mockReturnValueOnce(new Promise((r) => { resolve = r }))
  const err = vi.spyOn(console, 'error').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const { unmount } = setup()
  unmount()
  resolve({ data: [row({})], error: null })
  await new Promise((r) => setTimeout(r, 0))
  expect(err).not.toHaveBeenCalled()
  expect(warn).not.toHaveBeenCalled()
  err.mockRestore(); warn.mockRestore()
})

test('cards for plombier/peintre/electricien show scenes, other trades keep the icon', async () => {
  result = { data: [row({ id: 'a', categories: ['plombier'] }), row({ id: 'b', categories: ['peintre'] }), row({ id: 'c', categories: ['electricien'] }), row({ id: 'd', categories: ['carreleur'] })], error: null }
  setup()
  await waitFor(() => expect(screen.getByTestId('scene-plombier')).toBeInTheDocument())
  expect(screen.getByTestId('scene-peintre')).toBeInTheDocument()
  expect(screen.getByTestId('scene-electricien')).toBeInTheDocument()
  expect(screen.queryByTestId('scene-carreleur')).toBeNull()
})
