import { loadCatalog } from '@/i18n'
import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { type MonthlyBudget } from '../data/schema'
import { BudgetListTable } from './budget-list-table'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
  useNavigate: () => vi.fn(),
}))

const november: MonthlyBudget = {
  year: 2026,
  month: 11,
  receivedAmount: 160000,
  savedAmount: 54000,
  takenBackAmount: 20000,
  takenBack: [],
  netSavedAmount: 34000,
  recurringCharges: [],
  incomes: [],
}

function renderRow(budget: Partial<MonthlyBudget>) {
  render(
    <I18nProvider i18n={i18n}>
      <BudgetListTable
        data={[{ ...november, ...budget }]}
        rowCount={1}
        pagination={{ pageIndex: 0, pageSize: 10 }}
        onPaginationChange={vi.fn()}
        sorting={[]}
        onSortingChange={vi.fn()}
        ensurePageInRange={vi.fn()}
      />
    </I18nProvider>
  )
  return within(screen.getAllByRole('row')[1]).getAllByRole('cell')
}

beforeAll(() => loadCatalog('fr'))
afterEach(cleanup)

describe('BudgetListTable', () => {
  it('shows how a finished month went, from put aside to saved', () => {
    const cells = renderRow({}).map((cell) => cell.textContent)

    expect(cells[2]).toMatch(/540,00/)
    expect(cells[3]).toMatch(/200,00/)
    expect(cells[4]).toMatch(/340,00/)
  })

  it('does not announce a result before the end of the month', () => {
    const cells = renderRow({ netSavedAmount: undefined })

    expect(cells[2].textContent).toMatch(/540,00/)
    expect(cells[3].textContent).toBe('—')
    expect(cells[4].textContent).toBe('—')
  })

  it('shows a month that lost money in red', () => {
    const cells = renderRow({ netSavedAmount: -6000 })

    expect(cells[4].querySelector('.text-red-600')?.textContent).toMatch(
      /-60,00/
    )
  })

  it('only keeps the result on a phone', () => {
    const cells = renderRow({})

    expect(cells.map((c) => c.className.includes('max-sm:hidden'))).toEqual([
      false,
      false,
      true,
      true,
      false,
      true,
    ])
  })
})
