import { render, screen } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import i18n from '../i18n'
import AmbianceImage from '../components/home/AmbianceImage'

test('renders the repair scene with the caption and no img', async () => {
  await i18n.changeLanguage('fr')
  const { container } = render(<I18nextProvider i18n={i18n}><AmbianceImage /></I18nextProvider>)
  expect(screen.getByTestId('ambiance-image')).toBeInTheDocument()
  expect(screen.getByTestId('scene-repair')).toHaveAttribute('aria-hidden', 'true')
  expect(screen.getByText('Réparation et entretien')).toBeInTheDocument()
  expect(container.querySelector('img')).toBeNull()
})
