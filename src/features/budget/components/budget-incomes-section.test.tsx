import { loadCatalog } from '@/i18n'
import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { type MonthlyIncome } from '../data/schema'
import { BudgetIncomesSection } from './budget-incomes-section'

const expected: MonthlyIncome = {
  incomeSourceId: 's-1',
  label: 'Salaire',
  expectedAmount: 150000,
  expectedDay: 5,
}

function renderSection(entries: MonthlyIncome[]) {
  const onReceiveClick = vi.fn()
  render(
    <I18nProvider i18n={i18n}>
      <BudgetIncomesSection entries={entries} onReceiveClick={onReceiveClick} />
    </I18nProvider>
  )
  return onReceiveClick
}

beforeAll(() => loadCatalog('fr'))
afterEach(cleanup)

describe('BudgetIncomesSection', () => {
  it('offers to confirm an expected income', () => {
    const onReceiveClick = renderSection([expected])

    fireEvent.click(screen.getByRole('button', { name: 'Reçu' }))

    expect(screen.getByText('Attendu le 5')).toBeTruthy()
    expect(onReceiveClick).toHaveBeenCalledWith(expected)
  })

  it('shows the amount really received, not the usual one', () => {
    renderSection([
      {
        ...expected,
        receivedAmount: 162000,
        receivedAt: new Date('2026-12-29'),
      },
    ])

    expect(screen.getByText(/1.620,00/)).toBeTruthy()
    expect(screen.queryByText(/1.500,00/)).toBeNull()
    expect(screen.getByText(/Reçu le 29/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Reçu' })).toBeNull()
  })

  it('lets a received income be corrected', () => {
    const received = {
      ...expected,
      receivedAmount: 162000,
      receivedAt: new Date('2026-12-29'),
    }
    const onReceiveClick = renderSection([received])

    fireEvent.click(
      screen.getByRole('button', { name: 'Modifier le montant reçu' })
    )

    expect(onReceiveClick).toHaveBeenCalledWith(received)
  })

  it('puts what is still missing before what has arrived', () => {
    renderSection([
      {
        ...expected,
        incomeSourceId: 's-2',
        label: 'Aide',
        receivedAmount: 18000,
        receivedAt: new Date('2026-12-01'),
      },
      expected,
    ])

    const lines = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(lines[0]).toContain('Salaire')
    expect(lines[1]).toContain('Aide')
  })

  it('says when nothing is expected', () => {
    renderSection([])

    expect(screen.getByText('Aucun revenu attendu ce mois')).toBeTruthy()
  })
})
