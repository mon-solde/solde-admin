import { isAxiosError } from 'axios'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import {
  monthlyBudgetSchema,
  monthlyBudgetsPageSchema,
  type MonthlyBudget,
  type MonthlyBudgetsPage,
} from '../data/schema'

const MONTHLY_BUDGETS_KEY = ['monthly-budgets'] as const

function budgetByYearMonthKey(year: number, month: number) {
  return [...MONTHLY_BUDGETS_KEY, year, month] as const
}

// Single source of truth for "how many rows per page by default" — reused
// by useTableUrlState (features/budget/budget-list.tsx) so the table's
// resolved page size and the value actually sent to the backend can never
// disagree.
export const DEFAULT_PAGE_SIZE = 10

type MonthlyBudgetsFilters = {
  pageIndex?: number
  pageSize?: number
  sortBy?: 'month' | 'receivedAmount'
  sortOrder?: 'asc' | 'desc'
}

async function fetchMonthlyBudgets(
  filters: MonthlyBudgetsFilters = {}
): Promise<MonthlyBudgetsPage> {
  const { pageIndex, pageSize, sortBy, sortOrder } = filters
  const params: Record<string, string | number> = {}
  params.page = pageIndex ?? 0
  params.limit = pageSize ?? DEFAULT_PAGE_SIZE
  if (sortBy) params.sortBy = sortBy
  if (sortOrder) params.sortOrder = sortOrder

  const data = await apiClient.get('/v1/monthly-budgets', { params })
  return monthlyBudgetsPageSchema.parse(data)
}

async function fetchMonthlyBudget(
  year: number,
  month: number
): Promise<MonthlyBudget | null> {
  try {
    const data = await apiClient.get(`/v1/monthly-budgets/${year}/${month}`)
    return monthlyBudgetSchema.parse(data)
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

type ReceiveIncomePayload = {
  incomeSourceId: string
  year: number
  month: number
  amount: number
  receivedAt: string
}

async function receiveIncome({
  incomeSourceId,
  ...body
}: ReceiveIncomePayload): Promise<void> {
  return apiClient.put(
    `/v1/income-sources/${incomeSourceId}/received-incomes`,
    body
  )
}

type DeleteReceivedIncomePayload = {
  incomeSourceId: string
  year: number
  month: number
}

async function deleteReceivedIncome({
  incomeSourceId,
  year,
  month,
}: DeleteReceivedIncomePayload): Promise<void> {
  return apiClient.delete(
    `/v1/income-sources/${incomeSourceId}/received-incomes/${year}/${month}`
  )
}

export function useGetMonthlyBudgets(filters: MonthlyBudgetsFilters = {}) {
  const { pageIndex, pageSize, sortBy, sortOrder } = filters
  return useQuery({
    queryKey: [
      ...MONTHLY_BUDGETS_KEY,
      pageIndex ?? 0,
      pageSize ?? DEFAULT_PAGE_SIZE,
      sortBy ?? '',
      sortOrder ?? '',
    ],
    queryFn: () =>
      fetchMonthlyBudgets({ pageIndex, pageSize, sortBy, sortOrder }),
  })
}

export function useGetMonthlyBudget(year: number, month: number) {
  return useQuery<MonthlyBudget | null>({
    queryKey: budgetByYearMonthKey(year, month),
    queryFn: () => fetchMonthlyBudget(year, month),
  })
}

export function useReceiveIncome() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: receiveIncome,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MONTHLY_BUDGETS_KEY })
      queryClient.invalidateQueries({ queryKey: ['savings'] })
    },
  })
}

export function useDeleteReceivedIncome() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteReceivedIncome,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MONTHLY_BUDGETS_KEY })
      queryClient.invalidateQueries({ queryKey: ['savings'] })
    },
  })
}
