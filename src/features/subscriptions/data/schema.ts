import { z } from 'zod'

export const recurringChargeTypeSchema = z.enum(['AUTOMATIC', 'MANUAL'])
export type RecurringChargeType = z.infer<typeof recurringChargeTypeSchema>

export const subscriptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  amount: z.number().min(0),
  dueDay: z.number().min(1).max(31).optional(),
  type: recurringChargeTypeSchema,
  isActive: z.boolean(),
})
export type Subscription = z.infer<typeof subscriptionSchema>

// Sums over every charge matching the filters, not only the current page.
const subscriptionTotalsSchema = z.object({
  automatic: z.number(),
  manual: z.number(),
  total: z.number(),
})
export type SubscriptionTotals = z.infer<typeof subscriptionTotalsSchema>

export const subscriptionsPageSchema = z.object({
  data: z.array(subscriptionSchema),
  count: z.number(),
  limit: z.number(),
  page: z.number(),
  totals: subscriptionTotalsSchema,
})
export type SubscriptionsPage = z.infer<typeof subscriptionsPageSchema>
