import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { incomeSourcesPageSchema, type IncomeSourcesPage } from '../data/schema'

const INCOME_SOURCES_KEY = ['income-sources'] as const

// Single source of truth for "how many rows per page by default" — reused
// by useTableUrlState (features/income-sources/index.tsx) so the table's
// resolved page size and the value actually sent to the backend can never
// disagree.
export const DEFAULT_PAGE_SIZE = 10

type IncomeSourcesFilters = {
  status?: 'en cours' | 'inactif' | 'tous'
  search?: string
  pageIndex?: number
  pageSize?: number
  sortBy?: 'name' | 'amount' | 'expectedDay'
  sortOrder?: 'asc' | 'desc'
}

async function fetchIncomeSources(
  filters: IncomeSourcesFilters = {}
): Promise<IncomeSourcesPage> {
  const { status, search, pageIndex, pageSize, sortBy, sortOrder } = filters
  const params: Record<string, string | number> = {}
  // Absent status means "not specified yet", which defaults to 'en cours' —
  // only an explicit 'tous' should skip the status filter entirely.
  if (status !== 'tous')
    params.status = status === 'inactif' ? 'INACTIVE' : 'ACTIVE'
  if (search) params.search = search
  params.page = pageIndex ?? 0
  params.limit = pageSize ?? DEFAULT_PAGE_SIZE
  if (sortBy) params.sortBy = sortBy
  if (sortOrder) params.sortOrder = sortOrder

  const data = await apiClient.get('/v1/income-sources', { params })
  return incomeSourcesPageSchema.parse(data)
}

type CreateIncomeSourcePayload = {
  name: string
  amount: number
  expectedDay?: number
}

async function createIncomeSource(
  body: CreateIncomeSourcePayload & { appliesToCurrentMonth: boolean }
): Promise<{ id: string }> {
  return apiClient.post('/v1/income-sources', body)
}

type UpdateIncomeSourcePayload = CreateIncomeSourcePayload & {
  id: string
}

async function updateIncomeSource({
  id,
  ...body
}: UpdateIncomeSourcePayload): Promise<void> {
  return apiClient.put(`/v1/income-sources/${id}`, body)
}

async function deleteIncomeSource(id: string): Promise<void> {
  return apiClient.delete(`/v1/income-sources/${id}`)
}

type ToggleIncomeSourcePayload = {
  id: string
  appliesToCurrentMonth: boolean
}

async function activateIncomeSource({
  id,
  ...body
}: ToggleIncomeSourcePayload): Promise<void> {
  return apiClient.patch(`/v1/income-sources/${id}/activate`, body)
}

async function deactivateIncomeSource({
  id,
  ...body
}: ToggleIncomeSourcePayload): Promise<void> {
  return apiClient.patch(`/v1/income-sources/${id}/deactivate`, body)
}

export function useGetIncomeSources(filters: IncomeSourcesFilters = {}) {
  const { status, search, pageIndex, pageSize, sortBy, sortOrder } = filters
  return useQuery({
    queryKey: [
      ...INCOME_SOURCES_KEY,
      status ?? '',
      search ?? '',
      pageIndex ?? 0,
      pageSize ?? DEFAULT_PAGE_SIZE,
      sortBy ?? '',
      sortOrder ?? '',
    ],
    queryFn: () =>
      fetchIncomeSources({
        status,
        search,
        pageIndex,
        pageSize,
        sortBy,
        sortOrder,
      }),
  })
}

export function useCreateIncomeSource() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createIncomeSource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INCOME_SOURCES_KEY })
      queryClient.invalidateQueries({ queryKey: ['monthly-budgets'] })
      queryClient.invalidateQueries({ queryKey: ['savings'] })
    },
  })
}

export function useUpdateIncomeSource() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateIncomeSource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INCOME_SOURCES_KEY })
      queryClient.invalidateQueries({ queryKey: ['monthly-budgets'] })
      queryClient.invalidateQueries({ queryKey: ['savings'] })
    },
  })
}

export function useDeleteIncomeSource() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteIncomeSource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INCOME_SOURCES_KEY })
      queryClient.invalidateQueries({ queryKey: ['monthly-budgets'] })
      queryClient.invalidateQueries({ queryKey: ['savings'] })
    },
  })
}

export function useActivateIncomeSource() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: activateIncomeSource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INCOME_SOURCES_KEY })
      queryClient.invalidateQueries({ queryKey: ['monthly-budgets'] })
      queryClient.invalidateQueries({ queryKey: ['savings'] })
    },
  })
}

export function useDeactivateIncomeSource() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deactivateIncomeSource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INCOME_SOURCES_KEY })
      queryClient.invalidateQueries({ queryKey: ['monthly-budgets'] })
      queryClient.invalidateQueries({ queryKey: ['savings'] })
    },
  })
}
