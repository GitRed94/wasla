import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { Inbox } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'

const wrap = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('EmptyState', () => {
  it('renders title and text', () => {
    wrap(<EmptyState icon={Inbox} title="Rien ici" text="Revenez plus tard" />)
    expect(screen.getByText('Rien ici')).toBeInTheDocument()
    expect(screen.getByText('Revenez plus tard')).toBeInTheDocument()
  })
  it('renders a link when action.to is given', () => {
    wrap(<EmptyState icon={Inbox} title="t" action={{ label: 'Go', to: '/search' }} />)
    expect(screen.getByRole('link', { name: 'Go' })).toHaveAttribute('href', '/search')
  })
  it('calls onClick', async () => {
    const onClick = vi.fn()
    wrap(<EmptyState icon={Inbox} title="t" action={{ label: 'Do', onClick }} />)
    await userEvent.click(screen.getByRole('button', { name: 'Do' }))
    expect(onClick).toHaveBeenCalled()
  })
  it('icon is aria-hidden', () => {
    const { container } = wrap(<EmptyState icon={Inbox} title="t" />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
  it('works without icon', () => {
    wrap(<EmptyState icon={null} title="solo" />)
    expect(screen.getByText('solo')).toBeInTheDocument()
  })
})
