import { type MonthlyBudget } from '../data/schema'

export function useBudgetState(budget: MonthlyBudget) {
  const totalCharges = budget.recurringCharges.reduce(
    (sum, c) => sum + c.amount,
    0
  )
  // Nothing is saved until the charges are covered.
  const missingAmount = Math.max(totalCharges - budget.receivedAmount, 0)

  return {
    recurringCharges: budget.recurringCharges,
    incomes: budget.incomes,
    totalCharges,
    missingAmount,
  }
}
