import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useTableUrlState, type NavigateFn } from '@/hooks/use-table-url-state'
import {
  DEFAULT_PAGE_SIZE,
  useGetTasks,
  type TaskStatusFilter,
} from '@/features/vehicles/api/vehicles-api'
import { TasksTable } from './tasks-table'

// TanStack column id -> backend sort key.
const SORT_COLUMN_TO_API = {
  label: 'label',
  vehicleName: 'vehicleName',
  createdAt: 'createdAt',
} as const

const SEARCH_DEBOUNCE_MS = 300

// The URL keys the table reads and writes. A vehicle's page already uses
// `page`, `status`... for its debts table, hence the second set.
const URL_KEYS = {
  page: {
    page: 'page',
    pageSize: 'pageSize',
    filter: 'filter',
    status: 'status',
    sortBy: 'sortBy',
    sortOrder: 'sortOrder',
  },
  embedded: {
    page: 'taskPage',
    pageSize: 'taskPageSize',
    filter: 'taskFilter',
    status: 'taskStatus',
    sortBy: 'taskSortBy',
    sortOrder: 'taskSortOrder',
  },
}

type TasksListProps = {
  search: Record<string, unknown>
  navigate: NavigateFn
  // Set on a vehicle's page, to only list its tasks.
  fixedVehicleId?: string
}

export function TasksList({
  search,
  navigate,
  fixedVehicleId,
}: TasksListProps) {
  const keys = fixedVehicleId ? URL_KEYS.embedded : URL_KEYS.page
  const {
    pagination,
    onPaginationChange,
    sorting,
    onSortingChange,
    ensurePageInRange,
    globalFilter,
    onGlobalFilterChange,
  } = useTableUrlState({
    search,
    navigate,
    pagination: {
      pageKey: keys.page,
      pageSizeKey: keys.pageSize,
      defaultPage: 1,
      defaultPageSize: DEFAULT_PAGE_SIZE,
    },
    globalFilter: { enabled: true, key: keys.filter },
    sorting: {
      sortByKey: keys.sortBy,
      sortOrderKey: keys.sortOrder,
      columnIdToSortBy: SORT_COLUMN_TO_API,
      defaultSortBy: 'createdAt',
      defaultSortOrder: 'desc',
    },
  })
  const activeSort = sorting[0]
  const debouncedSearch = useDebouncedValue(globalFilter, SEARCH_DEBOUNCE_MS)
  const status = (search[keys.status] as TaskStatusFilter) || 'à faire'
  const vehicleId = fixedVehicleId ?? ((search.vehicleId as string) || '')

  const { data: page, isLoading } = useGetTasks({
    vehicleId,
    status,
    search: debouncedSearch,
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sortBy: activeSort
      ? SORT_COLUMN_TO_API[activeSort.id as keyof typeof SORT_COLUMN_TO_API]
      : undefined,
    sortOrder: activeSort ? (activeSort.desc ? 'desc' : 'asc') : undefined,
  })

  // Changing a filter always goes back to the first page.
  const setFilters = (patch: Record<string, string | undefined>) =>
    navigate({
      search: (prev) => ({ ...prev, [keys.page]: undefined, ...patch }),
    })

  return (
    <TasksTable
      data={page?.data ?? []}
      rowCount={page?.count ?? 0}
      isLoading={isLoading}
      pagination={pagination}
      onPaginationChange={onPaginationChange}
      sorting={sorting}
      onSortingChange={onSortingChange}
      ensurePageInRange={ensurePageInRange}
      globalFilter={globalFilter}
      onGlobalFilterChange={onGlobalFilterChange}
      status={status}
      onStatusChange={(value) =>
        setFilters({
          [keys.status]: value === 'à faire' ? undefined : value,
        })
      }
      vehicleId={vehicleId}
      onVehicleIdChange={(id) => setFilters({ vehicleId: id || undefined })}
      onResetFilters={() => {
        onGlobalFilterChange?.('')
        setFilters({
          [keys.filter]: undefined,
          [keys.status]: undefined,
          ...(fixedVehicleId ? {} : { vehicleId: undefined }),
        })
      }}
      hideVehicle={!!fixedVehicleId}
    />
  )
}
