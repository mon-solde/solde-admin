import { z } from 'zod'

const monthlyRecurringChargeSchema = z.object({
  id: z.string(),
  recurringChargeId: z.string().optional(),
  label: z.string(),
  amount: z.number(),
  type: z.enum(['AUTOMATIC', 'MANUAL']),
  dueDay: z.number().min(1).max(31).optional(),
})
export type MonthlyRecurringCharge = z.infer<
  typeof monthlyRecurringChargeSchema
>

const monthlyIncomeSchema = z.object({
  incomeSourceId: z.string(),
  label: z.string(),
  // Absent = nothing was expected this month (source paused or not started).
  expectedAmount: z.number().optional(),
  expectedDay: z.number().min(1).max(31).optional(),
  // Absent = not received yet.
  receivedAmount: z.number().optional(),
  receivedAt: z.coerce.date().optional(),
})
export type MonthlyIncome = z.infer<typeof monthlyIncomeSchema>

const takenBackSchema = z.object({
  // Absent = taken out of savings without saying what for.
  recurringChargeId: z.string().optional(),
  label: z.string().optional(),
  amount: z.number(),
})
export type TakenBack = z.infer<typeof takenBackSchema>

export const monthlyBudgetSchema = z.object({
  month: z.number().min(1).max(12),
  year: z.number(),
  receivedAmount: z.number(),
  savedAmount: z.number(),
  // Absent = the withdrawals of this month are not known.
  takenBackAmount: z.number().optional(),
  takenBack: z.array(takenBackSchema),
  // Absent = not known, or the month is not over.
  netSavedAmount: z.number().optional(),
  recurringCharges: z.array(monthlyRecurringChargeSchema),
  incomes: z.array(monthlyIncomeSchema),
})
export type MonthlyBudget = z.infer<typeof monthlyBudgetSchema>

export const monthlyBudgetsPageSchema = z.object({
  data: z.array(monthlyBudgetSchema),
  count: z.number(),
  limit: z.number(),
  page: z.number(),
})
export type MonthlyBudgetsPage = z.infer<typeof monthlyBudgetsPageSchema>
