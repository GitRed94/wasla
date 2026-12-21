import { render, screen, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import i18n from '../i18n'
import AllCategoriesDialog from '../components/home/AllCategoriesDialog'

function setup() {
  return render(
    <MemoryRouter>
      <I18nextProvider i18n={i18n}>
        <AllCategoriesDialog open onClose={() => {}} />
      </I18nextProvider>
    </MemoryRouter>
  )
}

afterEach(async () => {
  await act(async () => { await i18n.changeLanguage('fr') })
})

test.each([
  ['fr', 'Plomberie'],
  ['en', 'Plumbing'],
  ['ar', 'السباكة'],
])('cluster headings follow the language (%s)', async (lng, heading) => {
  await act(async () => { await i18n.changeLanguage(lng) })
  setup()
  expect(screen.getByText(heading)).toBeInTheDocument()
})
