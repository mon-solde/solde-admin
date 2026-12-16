import { eurosToCents } from '@/lib/money'
import {
  useAddSavingsWithdrawal,
  useDepositSavingsWithdrawal,
} from '../api/budget-api'
import { type MonthlyBudget, type SavingsDestination } from '../data/schema'

export function useBudgetState(budget: MonthlyBudget) {
  const { mutate: mutateAddWithdrawal } = useAddSavingsWithdrawal()
  const { mutate: mutateDepositWithdrawal } = useDepositSavingsWithdrawal()

  const totalCharges = budget.recurringCharges.reduce(
    (sum, c) => sum + c.amount,
    0
  )
  const availableAfterDeductions = budget.receivedSalary - totalCharges
  const availableForSavings = availableAfterDeductions

  // An amount not deposited yet counts for nothing until it is.
  const totalSaved = budget.savingsWithdrawals
    .filter((w) => w.isSettled)
    .reduce((sum, w) => sum + w.amount, 0)
  const remainingToSave = availableForSavings - totalSaved

  function addSavingsWithdrawal(withdrawal: {
    amount: number
    destination: SavingsDestination
    withdrawalDate: Date
    isSettled: boolean
  }) {
    mutateAddWithdrawal({
      budgetId: budget.id,
      amount: eurosToCents(withdrawal.amount),
      destination: withdrawal.destination,
      withdrawalDate: withdrawal.withdrawalDate.toISOString().split('T')[0],
      isSettled: withdrawal.isSettled,
    })
  }

  function depositSavingsWithdrawal(withdrawalId: string) {
    mutateDepositWithdrawal({ budgetId: budget.id, withdrawalId })
  }

  return {
    recurringCharges: budget.recurringCharges,
    totalCharges,
    availableAfterDeductions,
    availableForSavings,
    totalSaved,
    remainingToSave,
    addSavingsWithdrawal,
    depositSavingsWithdrawal,
  }
}
