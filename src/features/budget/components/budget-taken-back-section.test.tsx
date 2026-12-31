import { loadCatalog } from '@/i18n'
import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { type TakenBack } from '../data/schema'
import { BudgetTakenBackSection } from './budget-taken-back-section'

function renderSection(entries: TakenBack[], totalAmount: number) {
  render(
    <I18nProvider i18n={i18n}>
      <BudgetTakenBackSection entries={entries} totalAmount={totalAmount} />
    </I18nProvider>
  )
}

beforeAll(() => loadCatalog('fr'))
afterEach(cleanup)

describe('BudgetTakenBackSection', () => {
  it('shows the total and what it was for', () => {
    renderSection(
      [
        { recurringChargeId: 'c-1', label: 'Alimentation', amount: 9000 },
        { amount: 5000 },
      ],
      14000
    )

    expect(screen.getByRole('heading').textContent).toMatch(
      /Repris dans l'épargne : 140,00/
    )
    const lines = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(lines[0]).toMatch(/Alimentation.*90,00/)
    expect(lines[1]).toMatch(/Sans motif.*50,00/)
  })

  it('shows nothing when nothing was taken back', () => {
    renderSection([], 0)

    expect(screen.queryByRole('heading')).toBeNull()
  })
})
