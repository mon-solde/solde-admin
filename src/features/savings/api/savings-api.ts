import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { type SavingsHistoryKind, type WithdrawalReason } from '../data/data'

const SAVINGS_KEY = ['savings'] as const

// Single source of truth for "how many rows per page by default" — reused
// by useTableUrlState (features/savings/index.tsx) so the table's resolved
// page size and the value actually sent to the backend can never disagree.
export const DEFAULT_PAGE_SIZE = 10

const savingsSourceSchema = z
  .enum(['BANK', 'CASH'])
  .transform((v) => v.toLowerCase() as 'bank' | 'cash')

// What an entry is about, as raw data — the label shown to the user is
// composed (and translated) client-side, see data/labels.ts.
const savingsEntryDetailsSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('MANUAL'), label: z.string() }),
  z.object({
    type: z.literal('CHARGE'),
    recurringChargeId: z.string(),
    chargeName: z.string(),
    label: z.string().optional(),
  }),
  z.object({
    type: z.literal('TRANSFER'),
    from: savingsSourceSchema,
    to: savingsSourceSchema,
    label: z.string().optional(),
  }),
  z.object({ type: z.literal('DEBT'), contactName: z.string() }),
  z.object({
    type: z.literal('REPAYMENT'),
    contactName: z.string(),
    vehicleName: z.string().optional(),
  }),
  z.object({
    type: z.literal('BUDGET'),
    year: z.number(),
    month: z.number(),
    incomeNames: z.array(z.string()),
  }),
  z.object({
    type: z.literal('VEHICLE_EXPENSE'),
    expenseLabel: z.string(),
    vehicleName: z.string(),
  }),
  z.object({ type: z.literal('VEHICLE_SALE'), vehicleName: z.string() }),
])

const savingsHistoryItemSchema = z.object({
  id: z.string(),
  kind: z
    .enum(['ADDITION', 'WITHDRAWAL', 'TRANSFER'])
    .transform((v) => v.toLowerCase() as SavingsHistoryKind),
  source: savingsSourceSchema,
  amount: z.number(),
  details: savingsEntryDetailsSchema,
  note: z.string().optional(),
  isSettled: z.boolean(),
  date: z.coerce.date(),
})

const savingsPageSchema = z.object({
  balances: z.object({
    bank: z.number(),
    cash: z.number(),
    total: z.number(),
    inPocket: z.number(),
  }),
  data: z.array(savingsHistoryItemSchema),
  count: z.number(),
  limit: z.number(),
  page: z.number(),
})

type SavingsPage = z.infer<typeof savingsPageSchema>

type SavingsFilters = {
  kind?: SavingsHistoryKind | 'tous'
  source?: 'bank' | 'cash' | 'tous'
  search?: string
  pageIndex?: number
  pageSize?: number
  sortBy?: 'date' | 'amount'
  sortOrder?: 'asc' | 'desc'
}

async function fetchSavings(
  filters: SavingsFilters = {}
): Promise<SavingsPage> {
  const { kind, source, search, pageIndex, pageSize, sortBy, sortOrder } =
    filters
  const params: Record<string, string | number> = {}
  if (kind && kind !== 'tous') params.kind = kind.toUpperCase()
  if (source && source !== 'tous') params.source = source.toUpperCase()
  if (search) params.search = search
  params.page = pageIndex ?? 0
  params.limit = pageSize ?? DEFAULT_PAGE_SIZE
  if (sortBy) params.sortBy = sortBy
  if (sortOrder) params.sortOrder = sortOrder

  const data = await apiClient.get('/v1/savings/events', { params })
  return savingsPageSchema.parse(data)
}

type CreateSavingsEventPayload = {
  kind: 'ADDITION' | 'WITHDRAWAL'
  source: 'BANK' | 'CASH'
  amount: number
  label?: string
  date: string
  isSettled: boolean
  reason?: WithdrawalReason
}

async function createSavingsEvent(
  body: CreateSavingsEventPayload
): Promise<{ id: string }> {
  return apiClient.post('/v1/savings/events', body)
}

async function deleteSavingsEvent(id: string): Promise<void> {
  return apiClient.delete(`/v1/savings/events/${id}`)
}

async function settleSavingsEvent(id: string): Promise<void> {
  return apiClient.patch(`/v1/savings/events/${id}/settle`)
}

export function useGetSavings(filters: SavingsFilters = {}) {
  const { kind, source, search, pageIndex, pageSize, sortBy, sortOrder } =
    filters
  return useQuery({
    queryKey: [
      ...SAVINGS_KEY,
      kind ?? '',
      source ?? '',
      search ?? '',
      pageIndex ?? 0,
      pageSize ?? DEFAULT_PAGE_SIZE,
      sortBy ?? '',
      sortOrder ?? '',
    ],
    queryFn: () =>
      fetchSavings({
        kind,
        source,
        search,
        pageIndex,
        pageSize,
        sortBy,
        sortOrder,
      }),
  })
}

export function useCreateSavingsEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createSavingsEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SAVINGS_KEY })
      queryClient.invalidateQueries({ queryKey: ['monthly-budgets'] })
    },
  })
}

export function useSettleSavingsEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: settleSavingsEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SAVINGS_KEY })
      queryClient.invalidateQueries({ queryKey: ['monthly-budgets'] })
    },
  })
}

export function useDeleteSavingsEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteSavingsEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SAVINGS_KEY })
      queryClient.invalidateQueries({ queryKey: ['monthly-budgets'] })
    },
  })
}
