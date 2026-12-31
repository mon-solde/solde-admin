import { z } from 'zod'

export const incomeSourceSchema = z.object({
  id: z.string(),
  name: z.string(),
  amount: z.number().min(0),
  expectedDay: z.number().min(1).max(31).optional(),
  isActive: z.boolean(),
})
export type IncomeSource = z.infer<typeof incomeSourceSchema>

export const incomeSourcesPageSchema = z.object({
  data: z.array(incomeSourceSchema),
  count: z.number(),
  limit: z.number(),
  page: z.number(),
})
export type IncomeSourcesPage = z.infer<typeof incomeSourcesPageSchema>
