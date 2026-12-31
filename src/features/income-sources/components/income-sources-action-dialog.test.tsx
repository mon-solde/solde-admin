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
import { type IncomeSource } from '../data/schema'
import { IncomeSourcesActionDialog } from './income-sources-action-dialog'

vi.mock('@/lib/api-client', () => ({
  apiClient: { post: vi.fn(), put: vi.fn() },
}))
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
)

const salary: IncomeSource = {
  id: 's-1',
  name: 'Salaire',
  amount: 150000,
  isActive: true,
}

function renderDialog(currentRow?: IncomeSource) {
  const onOpenChange = vi.fn()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <I18nProvider i18n={i18n}>
        <IncomeSourcesActionDialog
          currentRow={currentRow}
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

function submit(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

beforeAll(() => loadCatalog('fr'))
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('IncomeSourcesActionDialog', () => {
  it('creates a source without a day, from the current month by default', async () => {
    const onOpenChange = renderDialog()
    fill('Nom', 'Salaire')
    fill('Montant', '1500,50')

    submit('Créer le revenu')

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(apiClient.post).toHaveBeenCalledWith('/v1/income-sources', {
      name: 'Salaire',
      amount: 150050,
      expectedDay: undefined,
      appliesToCurrentMonth: true,
    })
  })

  it('can start next month only', async () => {
    renderDialog()
    fill('Nom', 'Prime')
    fill('Montant', '190')
    fill('Jour prévu', '5')
    fireEvent.click(screen.getByRole('checkbox'))

    submit('Créer le revenu')

    await waitFor(() => expect(apiClient.post).toHaveBeenCalled())
    expect(vi.mocked(apiClient.post).mock.calls[0][1]).toEqual({
      name: 'Prime',
      amount: 19000,
      expectedDay: 5,
      appliesToCurrentMonth: false,
    })
  })

  it('refuses an empty name and an amount of 0', async () => {
    renderDialog()
    fill('Montant', '0')

    submit('Créer le revenu')

    expect(await screen.findByText('Le nom est requis')).toBeTruthy()
    expect(screen.getByText('Le montant doit être supérieur à 0')).toBeTruthy()
    expect(apiClient.post).not.toHaveBeenCalled()
  })

  it('refuses a day after the 31st', () => {
    renderDialog()
    fill('Nom', 'Salaire')
    fill('Montant', '1500')
    fill('Jour prévu', '32')

    submit('Créer le revenu')

    expect(
      screen.getByLabelText<HTMLInputElement>('Jour prévu').validity.valid
    ).toBe(false)
    expect(apiClient.post).not.toHaveBeenCalled()
  })

  it('edits without the box: an edit always counts from next month', async () => {
    renderDialog({ ...salary, expectedDay: 28 })
    expect(screen.queryByRole('checkbox')).toBeNull()
    fill('Jour prévu', '')
    expect(screen.getByLabelText<HTMLInputElement>('Jour prévu').value).toBe('')

    submit('Enregistrer')

    await waitFor(() => expect(apiClient.put).toHaveBeenCalled())
    expect(vi.mocked(apiClient.put).mock.calls[0]).toEqual([
      '/v1/income-sources/s-1',
      { name: 'Salaire', amount: 150000, expectedDay: undefined },
    ])
  })
})
