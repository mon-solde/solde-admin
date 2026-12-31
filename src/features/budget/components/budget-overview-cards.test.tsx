import { loadCatalog } from '@/i18n'
import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { BudgetOverviewCards } from './budget-overview-cards'

function renderCards(
  props: Partial<Parameters<typeof BudgetOverviewCards>[0]>
) {
  render(
    <I18nProvider i18n={i18n}>
      <BudgetOverviewCards
        receivedAmount={160000}
        recurringCharges={[]}
        totalCharges={106000}
        savedAmount={54000}
        takenBackAmount={20000}
        missingAmount={0}
        {...props}
      />
    </I18nProvider>
  )
}

beforeAll(() => loadCatalog('fr'))
afterEach(cleanup)

describe('BudgetOverviewCards', () => {
  it('shows what is saved so far while the month is not over', () => {
    renderCards({})

    expect(screen.getByText("Économisé pour l'instant")).toBeTruthy()
    expect(screen.getByText(/^340,00/)).toBeTruthy()
    expect(
      screen.getByText(/540,00.* mis de côté − 200,00.* repris/)
    ).toBeTruthy()
  })

  it('waits for the charges to be covered before showing a result', () => {
    renderCards({ savedAmount: 0, missingAmount: 5000 })

    expect(screen.getByText('Mis de côté')).toBeTruthy()
    expect(screen.getByText(/^0,00/)).toBeTruthy()
    expect(
      screen.getByText(/Encore 50,00.* pour couvrir les charges/)
    ).toBeTruthy()
    expect(screen.queryByText(/Économisé/)).toBeNull()
  })

  it('only shows what was put aside when withdrawals are not known', () => {
    renderCards({ takenBackAmount: undefined })

    expect(screen.getByText('Mis de côté')).toBeTruthy()
    expect(screen.getByText(/^540,00/)).toBeTruthy()
    expect(screen.queryByText(/repris/)).toBeNull()
  })

  it('shows what was really saved once the month is over, and why', () => {
    renderCards({ netSavedAmount: 34000 })

    expect(screen.getByText('Économisé')).toBeTruthy()
    expect(screen.getByText(/^340,00/).className).toContain('text-green-600')
    expect(
      screen.getByText(/540,00.* mis de côté − 200,00.* repris/)
    ).toBeTruthy()
    expect(screen.queryByText('Mis de côté')).toBeNull()
  })

  it('shows a month that lost money in red', () => {
    renderCards({ takenBackAmount: 60000, netSavedAmount: -6000 })

    expect(screen.getByText(/^-60,00/).className).toContain('text-red-600')
  })

  it('counts the charges that were not covered', () => {
    renderCards({
      savedAmount: 0,
      missingAmount: 5000,
      netSavedAmount: -25000,
    })

    expect(
      screen.getByText(/50,00.* de charges non couvertes, 200,00.* repris/)
    ).toBeTruthy()
  })
})
