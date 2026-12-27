import { useEffect, useMemo, useState } from 'react'
import { Cross2Icon } from '@radix-ui/react-icons'
import {
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { Trans, useLingui } from '@lingui/react/macro'
import { cn } from '@/lib/utils'
import { type UseTableUrlStateReturn } from '@/hooks/use-table-url-state'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DataTablePagination } from '@/components/data-table'
import { DataTableViewOptions } from '@/components/data-table/view-options'
import {
  useGetVehicles,
  type TaskStatusFilter,
} from '@/features/vehicles/api/vehicles-api'
import { type Task } from '@/features/vehicles/data/schema'
import { getTasksColumns } from './tasks-columns'

const FILTER_ALL = 'all'

type DataTableProps = Pick<
  UseTableUrlStateReturn,
  | 'pagination'
  | 'onPaginationChange'
  | 'sorting'
  | 'onSortingChange'
  | 'ensurePageInRange'
  | 'globalFilter'
  | 'onGlobalFilterChange'
> & {
  data: Task[]
  rowCount: number
  isLoading?: boolean
  status: TaskStatusFilter
  onStatusChange: (status: TaskStatusFilter) => void
  vehicleId: string
  onVehicleIdChange: (vehicleId: string) => void
  onResetFilters: () => void
  // On when the vehicle is already fixed by the page the table sits on.
  hideVehicle?: boolean
}

export function TasksTable({
  data,
  rowCount,
  isLoading,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  ensurePageInRange,
  globalFilter,
  onGlobalFilterChange,
  status,
  onStatusChange,
  vehicleId,
  onVehicleIdChange,
  onResetFilters,
  hideVehicle = false,
}: DataTableProps) {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    hideVehicle ? { vehicleName: false } : {}
  )
  const { i18n, t } = useLingui()
  const columns = useMemo(() => getTasksColumns(i18n), [i18n])

  const { data: vehiclesPage } = useGetVehicles({
    status: 'en cours',
    pageSize: 1000,
  })
  const vehicles = vehiclesPage?.data ?? []
  const isFiltered = Boolean(
    globalFilter || status !== 'à faire' || (!hideVehicle && vehicleId)
  )

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    rowCount,
    manualPagination: true,
    manualSorting: true,
    state: {
      sorting,
      columnVisibility,
      pagination,
    },
    onSortingChange,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    onPaginationChange,
  })

  useEffect(() => {
    ensurePageInRange(table.getPageCount())
  }, [table, ensurePageInRange])

  return (
    <div
      className={cn(
        'max-sm:has-[div[role="toolbar"]]:mb-16',
        'flex flex-1 flex-col gap-4'
      )}
    >
      <div className='flex items-center justify-between gap-2'>
        <div className='flex flex-1 flex-wrap items-center gap-2'>
          <Input
            placeholder={t`Filtrer par nom...`}
            value={globalFilter ?? ''}
            onChange={(event) => onGlobalFilterChange?.(event.target.value)}
            className='h-8 w-full sm:w-[250px]'
          />
          <Select
            value={status}
            onValueChange={(v) => onStatusChange(v as TaskStatusFilter)}
          >
            <SelectTrigger className='h-8 w-[150px]'>
              <SelectValue placeholder={t`Statut`} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='à faire'>
                <Trans>À faire</Trans>
              </SelectItem>
              <SelectItem value='faites'>
                <Trans>Faites</Trans>
              </SelectItem>
              <SelectItem value='toutes'>
                <Trans>Tous les statuts</Trans>
              </SelectItem>
            </SelectContent>
          </Select>
          {!hideVehicle && (
            <Select
              value={vehicleId || FILTER_ALL}
              onValueChange={(v) =>
                onVehicleIdChange(v === FILTER_ALL ? '' : v)
              }
            >
              <SelectTrigger className='h-8 w-[180px]'>
                <SelectValue placeholder={t`Véhicule`} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={FILTER_ALL}>
                  <Trans>Tous les véhicules</Trans>
                </SelectItem>
                {vehicles.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {isFiltered && (
            <Button
              variant='ghost'
              onClick={onResetFilters}
              className='h-8 px-2 lg:px-3'
            >
              <Trans>Réinitialiser</Trans>
              <Cross2Icon className='ms-2 h-4 w-4' />
            </Button>
          )}
        </div>
        <DataTableViewOptions table={table} />
      </div>
      <div className='overflow-hidden rounded-md border'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className='group/row'>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                      header.column.columnDef.meta?.className,
                      header.column.columnDef.meta?.thClassName
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {columns.map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className='h-4 w-full' />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className='group/row'>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        'bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                        cell.column.columnDef.meta?.className,
                        cell.column.columnDef.meta?.tdClassName
                      )}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center'
                >
                  <Trans>Aucun résultat.</Trans>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} className='mt-auto' />
    </div>
  )
}
