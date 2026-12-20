import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import FieldError, { inputClass } from '../components/ui/FieldError'
import SelectField from '../components/ui/SelectField'

describe('FieldError', () => {
  it('renders an alert with id x-error', () => {
    render(<FieldError id="x" message="Requis" />)
    const el = screen.getByRole('alert')
    expect(el).toHaveTextContent('Requis')
    expect(el.id).toBe('x-error')
  })
  it('renders nothing without a message', () => {
    const { container, rerender } = render(<FieldError id="x" message="" />)
    expect(container).toBeEmptyDOMElement()
    rerender(<FieldError id="x" />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('inputClass', () => {
  it('switches border colour', () => {
    expect(inputClass(true)).toContain('border-red-500')
    expect(inputClass(true)).not.toContain('border-gray-300')
    expect(inputClass(false)).toContain('border-gray-300')
    expect(inputClass(false)).not.toContain('border-red-500')
  })
})

describe('SelectField invalid state', () => {
  const opts = [{ value: 'a', label: 'A' }]
  it('marks the trigger invalid', () => {
    render(<SelectField id="wilaya" invalid value="" onChange={() => {}} placeholder="Choisir" options={opts} />)
    const btn = screen.getByRole('combobox')
    expect(btn.id).toBe('wilaya')
    expect(btn).toHaveAttribute('aria-invalid', 'true')
    expect(btn).toHaveAttribute('aria-describedby', 'wilaya-error')
    expect(btn.className).toContain('border-red-500')
  })
  it('keeps the grey border when valid', () => {
    render(<SelectField id="wilaya" value="" onChange={() => {}} placeholder="Choisir" options={opts} />)
    const btn = screen.getByRole('combobox')
    expect(btn.className).toContain('border-gray-200')
    expect(btn).not.toHaveAttribute('aria-invalid')
  })
})
