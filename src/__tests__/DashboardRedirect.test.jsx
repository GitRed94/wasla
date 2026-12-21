import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { vi } from 'vitest'
import DashboardRedirect from '../components/auth/DashboardRedirect'

const state = vi.hoisted(() => ({ auth: {} }))
vi.mock('../context/AuthContext', () => ({ useAuth: () => state.auth }))

function Where() {
  const loc = useLocation()
  return <div>at:{loc.pathname}{loc.search}</div>
}

function setup() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>
  )
}

test('guest goes to /login', () => {
  state.auth = { user: null, profile: null, loading: false }
  setup()
  expect(screen.getByText('at:/login')).toBeInTheDocument()
})

test('client goes to /', () => {
  state.auth = { user: { id: 'u' }, profile: { role: 'client' }, loading: false }
  setup()
  expect(screen.getByText('at:/')).toBeInTheDocument()
})

test('prestataire goes to the dashboard tab', () => {
  state.auth = { user: { id: 'u' }, profile: { role: 'prestataire' }, loading: false }
  setup()
  expect(screen.getByText('at:/mon-profil-presta?tab=dashboard')).toBeInTheDocument()
})

test('renders nothing while loading or while the profile is unknown', () => {
  state.auth = { user: null, profile: null, loading: true }
  const { container, unmount } = setup()
  expect(container).toBeEmptyDOMElement()
  unmount()
  state.auth = { user: { id: 'u' }, profile: null, loading: false }
  const second = setup()
  expect(second.container).toBeEmptyDOMElement()
})
