import { Link } from '@tanstack/react-router'
import { type ColumnDef } from '@tanstack/react-table'
import { type I18n } from '@lingui/core'
import { t } from '@lingui/core/macro'
import { formatShortDate } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'
import { type Task } from '@/features/vehicles/data/schema'
import { DataTableRowActions } from './data-table-row-actions'
import { TaskDoneCheckbox } from './task-done-checkbox'

export function getTasksColumns(i18n: I18n): ColumnDef<Task>[] {
  return [
    {
      id: 'done',
      header: () => <span className='sr-only'>{t`Fait`}</span>,
      meta: {
        className: cn('max-md:sticky start-0 z-10 rounded-tl-[inherit] w-10'),
      },
      cell: ({ row }) => <TaskDoneCheckbox task={row.original} />,
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'label',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t`À faire`} />
      ),
      cell: ({ row }) => (
        <LongText
          className={cn(
            'max-w-48 ps-3 sm:max-w-96',
            row.original.doneAt && 'text-muted-foreground line-through'
          )}
        >
          {row.original.label}
        </LongText>
      ),
      enableHiding: false,
    },
    {
      accessorKey: 'vehicleName',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t`Véhicule`} />
      ),
      cell: ({ row }) => (
        <Link
          to='/vehicles/$vehicleId'
          params={{ vehicleId: row.original.vehicleId }}
          className='hover:underline'
        >
          {row.original.vehicleName}
        </Link>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t`Ajouté le`} />
      ),
      cell: ({ row }) => (
        <div className='text-muted-foreground'>
          {formatShortDate(row.original.createdAt, i18n.locale)}
        </div>
      ),
    },
    {
      id: 'actions',
      cell: DataTableRowActions,
    },
  ]
}
