import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { loadCatalog } from '@/i18n'
import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { apiClient } from '@/lib/api-client'
import { type MonthlyIncome } from '../data/schema'
import { BudgetReceiveIncomeDialog } from './budget-receive-income-dialog'

vi.mock('@/lib/api-client', () => ({
  apiClient: { put: vi.fn(), delete: vi.fn() },
}))

const expected: MonthlyIncome = {
  incomeSourceId: 's-1',
  label: 'Salaire',
  expectedAmount: 150000,
}
const received: MonthlyIncome = {
  ...expected,
  receivedAmount: 162000,
  receivedAt: new Date('2026-12-29'),
}

function renderDialog(income: MonthlyIncome) {
  const onOpenChange = vi.fn()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <I18nProvider i18n={i18n}>
        <BudgetReceiveIncomeDialog
          year={2027}
          month={1}
          income={income}
          open
          onOpenChange={onOpenChange}
        />
      </I18nProvider>
    </QueryClientProvider>
  )
  return onOpenChange
}

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

beforeAll(() => loadCatalog('fr'))
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('BudgetReceiveIncomeDialog', () => {
  it('confirms the usual amount for the month on screen, not the one of the date', async () => {
    const onOpenChange = renderDialog(expected)
    fill('Date de réception', '2026-12-29')

    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(apiClient.put).toHaveBeenCalledWith(
      '/v1/income-sources/s-1/received-incomes',
      { year: 2027, month: 1, amount: 150000, receivedAt: '2026-12-29' }
    )
  })

  it('starts from what was received when correcting it', async () => {
    renderDialog(received)

    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(apiClient.put).toHaveBeenCalled())
    expect(vi.mocked(apiClient.put).mock.calls[0][1]).toEqual({
      year: 2027,
      month: 1,
      amount: 162000,
      receivedAt: '2026-12-29',
    })
  })

  it('refuses an amount of 0', async () => {
    renderDialog(expected)
    fill('Montant reçu', '0')

    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(
      await screen.findByText('Le montant doit être supérieur à 0')
    ).toBeTruthy()
    expect(apiClient.put).not.toHaveBeenCalled()
  })

  it('puts a received income back to expected', async () => {
    const onOpenChange = renderDialog(received)

    fireEvent.click(screen.getByRole('button', { name: 'Pas encore reçu' }))

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(apiClient.delete).toHaveBeenCalledWith(
      '/v1/income-sources/s-1/received-incomes/2027/1'
    )
  })

  it('has nothing to cancel while the income is only expected', () => {
    renderDialog(expected)

    expect(screen.queryByRole('button', { name: 'Pas encore reçu' })).toBeNull()
  })
})
