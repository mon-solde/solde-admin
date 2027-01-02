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
import { getCookie, removeCookie } from '@/lib/cookies'
import { type MonthlyIncome } from '../data/schema'
import { IncomeReminder } from './income-reminder'

vi.mock('@/lib/api-client', () => ({
  apiClient: { get: vi.fn(), put: vi.fn(), delete: vi.fn() },
}))

const salary: MonthlyIncome = {
  incomeSourceId: 's-1',
  label: 'Salaire',
  expectedAmount: 150000,
}
const bonus: MonthlyIncome = {
  incomeSourceId: 's-2',
  label: 'Prime',
  expectedAmount: 19000,
  expectedDay: 5,
}

const salaryQuestion = 'Avez-vous reçu « Salaire » ?'
const bonusQuestion = 'Avez-vous reçu « Prime » ?'

let queryClient: QueryClient
let rerender: (ui: React.ReactNode) => void

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider i18n={i18n}>
        <IncomeReminder />
      </I18nProvider>
    </QueryClientProvider>
  )
}

async function openApp(
  today: string,
  incomes: MonthlyIncome[],
  time = '12:00:00'
) {
  cleanup()
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${today}T${time}`) })
  const [year, month] = today.split('-').map(Number)
  vi.mocked(apiClient.get).mockResolvedValue({
    year,
    month,
    receivedAmount: 0,
    savedAmount: 0,
    takenBack: [],
    recurringCharges: [],
    incomes,
  })
  queryClient = new QueryClient()
  rerender = render(<App />).rerender
  await waitFor(() =>
    expect(queryClient.getQueryCache().getAll()[0].state.status).toBe('success')
  )
}

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

beforeAll(() => loadCatalog('fr'))
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.clearAllMocks()
  removeCookie('income_reminder_s-1')
  removeCookie('income_reminder_s-2')
})

describe('IncomeReminder', () => {
  it('asks from the 1st when the day is unknown', async () => {
    await openApp('2027-02-01', [salary])

    expect(await screen.findByText(salaryQuestion)).toBeTruthy()
    expect(apiClient.get).toHaveBeenCalledWith('/v1/monthly-budgets/2027/2')
  })

  it('waits for the expected day', async () => {
    await openApp('2027-02-04', [bonus])
    expect(screen.queryByRole('dialog')).toBeNull()

    await openApp('2027-02-05', [bonus])
    expect(await screen.findByText(bonusQuestion)).toBeTruthy()
  })

  it('asks on the last day of a month too short for the expected day', async () => {
    await openApp('2027-02-28', [{ ...bonus, expectedDay: 31 }])

    expect(await screen.findByText(bonusQuestion)).toBeTruthy()
  })

  it('never asks about an income already received or not expected', async () => {
    await openApp('2027-02-10', [
      { ...salary, receivedAmount: 1, receivedAt: new Date('2027-01-28') },
      { ...bonus, expectedAmount: undefined },
    ])

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('records the amount, corrected if needed', async () => {
    await openApp('2027-02-02', [salary])
    await screen.findByText(salaryQuestion)
    fireEvent.change(screen.getByLabelText('Montant reçu'), {
      target: { value: '1620' },
    })

    click('Oui, reçu')

    await waitFor(() => expect(apiClient.put).toHaveBeenCalled())
    expect(vi.mocked(apiClient.put).mock.calls[0]).toEqual([
      '/v1/income-sources/s-1/received-incomes',
      { year: 2027, month: 2, amount: 162000, receivedAt: '2027-02-02' },
    ])
  })

  it('suggests the local day just after midnight', async () => {
    await openApp('2027-02-02', [salary], '00:30:00')
    await screen.findByText(salaryQuestion)

    expect(
      screen.getByLabelText<HTMLInputElement>('Date de réception').value
    ).toBe('2027-02-02')
  })

  it('asks again the next day, not the same day, after "Pas encore"', async () => {
    await openApp('2027-02-01', [salary])
    await screen.findByText(salaryQuestion)
    click('Pas encore')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    await openApp('2027-02-01', [salary])
    expect(screen.queryByRole('dialog')).toBeNull()

    await openApp('2027-02-02', [salary])
    expect(await screen.findByText(salaryQuestion)).toBeTruthy()
    expect(apiClient.put).not.toHaveBeenCalled()
  })

  it('asks again the next day in an app left open', async () => {
    await openApp('2027-02-01', [salary])
    await screen.findByText(salaryQuestion)
    click('Pas encore')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    vi.setSystemTime(new Date('2027-02-02T12:00:00'))
    // Changing page renders the layout again.
    rerender(<App />)

    expect(await screen.findByText(salaryQuestion)).toBeTruthy()
  })

  it('stays open on a touch or a click outside, and on Escape', async () => {
    await openApp('2027-02-01', [salary])
    await screen.findByText(salaryQuestion)
    // The window only listens to the outside once it is on screen.
    await new Promise((resolve) => setTimeout(resolve))

    for (const pointerType of ['mouse', 'touch']) {
      fireEvent.pointerDown(document.body, { pointerType })
      fireEvent.click(document.body)
    }
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })

    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(getCookie('income_reminder_s-1')).toBeUndefined()
  })

  it('treats the close button as "Pas encore"', async () => {
    await openApp('2027-02-01', [salary])
    await screen.findByText(salaryQuestion)
    click('Fermer')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    await openApp('2027-02-01', [salary])
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('asks about one income after the other', async () => {
    await openApp('2027-02-06', [salary, bonus])
    await screen.findByText(salaryQuestion)
    expect(screen.queryByText(bonusQuestion)).toBeNull()

    click('Pas encore')

    expect(await screen.findByText(bonusQuestion)).toBeTruthy()
  })
})
