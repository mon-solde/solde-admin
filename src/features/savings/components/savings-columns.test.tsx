import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { loadCatalog } from '@/i18n'
import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { type SavingsHistoryEntry } from '../data/data'
import { getSavingsColumns } from './savings-columns'

vi.mock('./data-table-row-actions', () => ({ DataTableRowActions: () => null }))

const transfer: SavingsHistoryEntry = {
  id: 'transfer',
  kind: 'transfer',
  source: 'cash',
  amount: 80000,
  details: { type: 'TRANSFER', from: 'cash', to: 'bank' },
  isSettled: true,
  date: new Date('2026-04-26'),
}

function Cells({ entry }: { entry: SavingsHistoryEntry }) {
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: [entry],
    columns: getSavingsColumns(i18n),
    getCoreRowModel: getCoreRowModel(),
  })
  return table
    .getRowModel()
    .rows[0].getVisibleCells()
    .map((cell) => (
      <div key={cell.id} data-testid={cell.column.id}>
        {flexRender(cell.column.columnDef.cell, cell.getContext())}
      </div>
    ))
}

function cellTexts(entry: SavingsHistoryEntry) {
  render(
    <I18nProvider i18n={i18n}>
      <Cells entry={entry} />
    </I18nProvider>
  )
  return ['label', 'source', 'kind', 'isSettled', 'amount'].map((id) =>
    screen.getByTestId(id).textContent?.replace(/\s/g, ' ')
  )
}

beforeAll(() => loadCatalog('fr'))
afterEach(cleanup)

describe('savings columns', () => {
  it('shows a transfer on one line, without a sign', () => {
    expect(cellTexts(transfer)).toEqual([
      'Transfert espèces → banque',
      'Espèces → Banque',
      'Transfert',
      '',
      '800,00 €',
    ])
  })

  it('says a transfer on its way is still on me', () => {
    expect(cellTexts({ ...transfer, isSettled: false })[3]).toBe(
      'Encore sur moi'
    )
  })

  it('keeps the sign of the other movements', () => {
    const details = { type: 'MANUAL' as const, label: 'Prime' }
    expect(cellTexts({ ...transfer, kind: 'addition', details })[4]).toBe(
      '+800,00 €'
    )
    cleanup()
    expect(cellTexts({ ...transfer, kind: 'withdrawal', details })[4]).toBe(
      '-800,00 €'
    )
  })
})
