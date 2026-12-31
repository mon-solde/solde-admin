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
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import { apiClient } from '@/lib/api-client'
import { SavingsActionDialog } from './savings-action-dialog'
import { SavingsProvider } from './savings-provider'

vi.mock('@/lib/api-client', () => ({
  apiClient: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}))
vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: React.ReactNode }) => (
    <a href='/'>{children}</a>
  ),
}))
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
)

const charges = ['Alimentation', 'Imprévus'].map((name) => ({
  id: `id-${name}`,
  name,
  amount: 20000,
  type: 'MANUAL',
  isActive: true,
}))

function renderDialog() {
  const onOpenChange = vi.fn()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <I18nProvider i18n={i18n}>
        <SavingsProvider>
          <SavingsActionDialog open onOpenChange={onOpenChange} />
        </SavingsProvider>
      </I18nProvider>
    </QueryClientProvider>
  )
  return onOpenChange
}

async function choose(name: string) {
  fireEvent.click(await screen.findByRole('radio', { name }))
}

function fillAmount(value: string) {
  fireEvent.change(screen.getByLabelText('Montant'), { target: { value } })
}

// Radix keeps a native <select> behind each of its own.
function select(value: string) {
  const native = [...document.querySelectorAll('select')].find((element) =>
    [...element.options].some((option) => option.value === value)
  )
  fireEvent.change(native!, { target: { value } })
}

async function submittedBody() {
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
  await waitFor(() => expect(apiClient.post).toHaveBeenCalled())
  return vi.mocked(apiClient.post).mock.calls[0][1]
}

beforeAll(() => loadCatalog('fr'))
beforeEach(() => {
  vi.mocked(apiClient.get).mockResolvedValue({
    data: charges,
    count: 2,
    limit: 100,
    page: 0,
    totals: { automatic: 0, manual: 40000, total: 40000 },
  })
})
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('SavingsActionDialog', () => {
  it('takes the money for a charge from the bank, already paid by default', async () => {
    const onOpenChange = renderDialog()
    await choose('Alimentation')
    fillAmount('30')

    expect(
      screen.getByRole('radio', { name: 'Déjà payé', checked: true })
    ).toBeTruthy()
    expect(await submittedBody()).toEqual({
      kind: 'WITHDRAWAL',
      source: 'BANK',
      amount: 3000,
      label: undefined,
      date: expect.any(String),
      isSettled: true,
      reason: { type: 'CHARGE', recurringChargeId: 'id-Alimentation' },
    })
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
  })

  it('offers the active manual charges and the transfer, nothing else', async () => {
    renderDialog()
    await screen.findByRole('radio', { name: 'Alimentation' })

    expect(screen.getAllByRole('radio').map((r) => r.textContent)).toEqual([
      'Alimentation',
      'Imprévus',
      'Transfert banque ↔ espèces',
    ])
    expect(vi.mocked(apiClient.get).mock.calls[0][1]?.params).toMatchObject({
      type: 'MANUAL',
      status: 'ACTIVE',
    })
  })

  it('keeps money taken from the bank on me until it is spent', async () => {
    renderDialog()
    await choose('Alimentation')
    await choose('Encore sur moi')
    fillAmount('50')

    expect(await submittedBody()).toMatchObject({
      source: 'BANK',
      isSettled: false,
    })
  })

  it('asks where the money is only once the reason is known', async () => {
    renderDialog()
    await screen.findByRole('radio', { name: 'Alimentation' })

    expect(screen.queryByText("Où est l'argent maintenant ?")).toBeNull()
  })

  it('can take cash instead', async () => {
    renderDialog()
    await choose('Imprévus')
    fireEvent.click(screen.getByRole('button', { name: 'Changer' }))
    select('cash')
    await choose('Encore sur moi')
    fillAmount('40')
    fireEvent.change(screen.getByLabelText('Précision (optionnel)'), {
      target: { value: 'Casque' },
    })

    expect(await submittedBody()).toMatchObject({
      source: 'CASH',
      label: 'Casque',
      isSettled: false,
    })
  })

  it('notes a transfer once, still on me by default', async () => {
    renderDialog()
    await choose('Transfert banque ↔ espèces')
    select('cash')
    fillAmount('100')

    expect(screen.getByRole('radio', { name: 'À la banque' })).toBeTruthy()
    expect(await submittedBody()).toMatchObject({
      kind: 'WITHDRAWAL',
      source: 'CASH',
      isSettled: false,
      reason: { type: 'TRANSFER' },
    })
  })

  it('forgets the answers of a transfer when the reason changes', async () => {
    renderDialog()
    await choose('Transfert banque ↔ espèces')
    select('cash')
    await choose('Alimentation')
    fillAmount('30')

    expect(await submittedBody()).toMatchObject({
      source: 'BANK',
      isSettled: true,
    })
  })

  it('refuses a withdrawal without a reason', async () => {
    renderDialog()
    fillAmount('30')

    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(await screen.findByText('Choisissez une réponse')).toBeTruthy()
    expect(apiClient.post).not.toHaveBeenCalled()
  })

  it('keeps an addition as before, with a label and no reason', async () => {
    renderDialog()
    await choose('Alimentation')
    select('addition')
    fillAmount('50')
    expect(screen.queryByText("C'est pour quoi ?")).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(await screen.findByText('Libellé requis')).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Libellé'), {
      target: { value: 'Prime' },
    })
    const body = await submittedBody()
    expect(body).toMatchObject({ kind: 'ADDITION', label: 'Prime' })
    expect(body).toHaveProperty('reason', undefined)
  })
})
