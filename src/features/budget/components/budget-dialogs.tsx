import { useBudget } from './budget-provider'
import { BudgetReceiveIncomeDialog } from './budget-receive-income-dialog'

type BudgetDialogsProps = {
  year: number
  month: number
}

export function BudgetDialogs({ year, month }: BudgetDialogsProps) {
  const { open, setOpen, currentIncome, setCurrentIncome } = useBudget()

  return (
    <>
      {currentIncome && (
        <BudgetReceiveIncomeDialog
          key={`budget-receive-income-${currentIncome.incomeSourceId}`}
          year={year}
          month={month}
          income={currentIncome}
          open={open === 'receiveIncome'}
          onOpenChange={() => {
            setOpen('receiveIncome')
            setTimeout(() => setCurrentIncome(null), 500)
          }}
        />
      )}
    </>
  )
}
