import { loadCatalog } from '@/i18n'
import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { type MonthlyRecurringCharge } from '../data/schema'
import { BudgetChargesSection } from './budget-charges-section'

function renderSection(entries: MonthlyRecurringCharge[]) {
  render(
    <I18nProvider i18n={i18n}>
      <BudgetChargesSection entries={entries} />
    </I18nProvider>
  )
}

beforeAll(() => loadCatalog('fr'))
afterEach(cleanup)

describe('BudgetChargesSection', () => {
  it('lists the most expensive charge first', () => {
    renderSection([
      { id: 'c-1', label: 'Internet', amount: 3200, type: 'AUTOMATIC' },
      { id: 'c-2', label: 'Loyer', amount: 68000, type: 'AUTOMATIC' },
      { id: 'c-3', label: 'Assurance', amount: 4500, type: 'MANUAL' },
    ])

    const lines = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(lines[0]).toContain('Loyer')
    expect(lines[1]).toContain('Assurance')
    expect(lines[2]).toContain('Internet')
  })

  it('shows the day of a charge, not whether it is automatic', () => {
    renderSection([
      {
        id: 'c-1',
        label: 'Loyer',
        amount: 68000,
        type: 'AUTOMATIC',
        dueDay: 3,
      },
    ])

    expect(screen.getByText('Le 3')).toBeTruthy()
    expect(screen.queryByText('Automatique')).toBeNull()
  })

  it('says when there is no charge', () => {
    renderSection([])

    expect(screen.getByText('Aucune charge ce mois')).toBeTruthy()
  })
})
