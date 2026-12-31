import { type ColumnDef } from '@tanstack/react-table'
import { type I18n } from '@lingui/core'
import { t } from '@lingui/core/macro'
import { formatDayMonthYear } from '@/lib/dates'
import { centsToEuros, formatEuros } from '@/lib/money'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'
import { PendingBadge } from '@/components/pending-badge'
import {
  type SavingsHistoryEntry,
  savingsMovementKinds,
  savingsSources,
} from '../data/data'
import { getSavingsEntryLabel, getSavingsEntryNote } from '../data/labels'
import { DataTableRowActions } from './data-table-row-actions'

export function getSavingsColumns(
  i18n: I18n
): ColumnDef<SavingsHistoryEntry>[] {
  return [
    {
      accessorKey: 'date',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t`Date`} />
      ),
      cell: ({ row }) => (
        <span className='text-sm'>
          {formatDayMonthYear(row.getValue('date'), i18n.locale)}
        </span>
      ),
    },
    {
      id: 'label',
      accessorFn: (entry) => getSavingsEntryLabel(entry.details, i18n.locale),
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t`Libellé`} />
      ),
      cell: ({ row }) => {
        const note = getSavingsEntryNote(row.original)
        return (
          <div className='flex flex-col'>
            <span className='text-sm'>{row.getValue('label')}</span>
            {note && (
              <span className='text-xs text-muted-foreground'>{note}</span>
            )}
          </div>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'source',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t`Compte`} />
      ),
      cell: ({ row }) => {
        const { details, source } = row.original
        const accounts =
          details.type === 'TRANSFER' ? [details.from, details.to] : [source]
        return (
          <Badge variant='outline'>
            {accounts
              .map((account) =>
                i18n._(savingsSources.find((s) => s.value === account)!.label)
              )
              .join(' → ')}
          </Badge>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'kind',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t`Type`} />
      ),
      cell: ({ row }) => (
        <Badge variant='outline'>
          {i18n._(
            savingsMovementKinds.find((k) => k.value === row.original.kind)!
              .label
          )}
        </Badge>
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'isSettled',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t`Statut`} />
      ),
      cell: ({ row }) => {
        const { isSettled, kind } = row.original
        if (isSettled) return null
        return (
          <PendingBadge>
            {kind === 'addition' ? t`Pas encore déposé` : t`Encore sur moi`}
          </PendingBadge>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: 'amount',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t`Montant`} />
      ),
      cell: ({ row }) => {
        const { kind, amount } = row.original
        return (
          <span
            className={cn(
              'font-semibold',
              kind === 'addition' && 'text-green-600',
              kind === 'withdrawal' && 'text-red-600'
            )}
          >
            {kind === 'addition' && '+'}
            {kind === 'withdrawal' && '-'}
            {formatEuros(centsToEuros(amount), i18n.locale)}
          </span>
        )
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => <DataTableRowActions row={row} />,
    },
  ]
}
